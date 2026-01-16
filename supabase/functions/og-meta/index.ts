import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// List of known social media and messaging app crawlers
const crawlerUserAgents = [
  "facebookexternalhit",
  "Facebot",
  "Twitterbot",
  "WhatsApp",
  "LinkedInBot",
  "Slackbot",
  "TelegramBot",
  "Discordbot",
  "Pinterest",
  "Googlebot",
  "bingbot",
];

function isCrawler(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return crawlerUserAgents.some((crawler) =>
    userAgent.toLowerCase().includes(crawler.toLowerCase())
  );
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + "...";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const articleId = url.searchParams.get("id");
    const userAgent = req.headers.get("user-agent");

    // If not a crawler, redirect to the actual page
    if (!isCrawler(userAgent)) {
      const siteUrl = Deno.env.get("SITE_URL") || "https://kasantuban.org";
      return new Response(null, {
        status: 302,
        headers: {
          ...corsHeaders,
          Location: `${siteUrl}/berita/${articleId}`,
        },
      });
    }

    if (!articleId) {
      return new Response("Article ID required", {
        status: 400,
        headers: corsHeaders,
      });
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Fetch article data
    const { data: article, error } = await supabase
      .from("articles")
      .select("id, title, content, image_url, category, author_name, created_at")
      .eq("id", articleId)
      .eq("status", "published")
      .single();

    if (error || !article) {
      console.error("Article not found:", error);
      return new Response("Article not found", {
        status: 404,
        headers: corsHeaders,
      });
    }

    // Generate description from content
    const plainContent = stripHtml(article.content);
    const description = truncate(plainContent, 160);

    // Site configuration
    const siteUrl = Deno.env.get("SITE_URL") || "https://kasantuban.org";
    const siteName = "Keluarga Alumni Santri An-Nidhomiyyah";
    const articleUrl = `${siteUrl}/berita/${article.id}`;
    const imageUrl = article.image_url || `${siteUrl}/hero-og.jpg`;

    // Generate HTML with Open Graph meta tags
    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  
  <!-- Primary Meta Tags -->
  <title>${article.title} - ${siteName}</title>
  <meta name="title" content="${article.title}">
  <meta name="description" content="${description}">
  <meta name="author" content="${article.author_name || siteName}">
  
  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="article">
  <meta property="og:url" content="${articleUrl}">
  <meta property="og:title" content="${article.title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${imageUrl}">
  <meta property="og:site_name" content="${siteName}">
  <meta property="article:published_time" content="${article.created_at}">
  ${article.author_name ? `<meta property="article:author" content="${article.author_name}">` : ""}
  
  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${articleUrl}">
  <meta name="twitter:title" content="${article.title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${imageUrl}">
  
  <!-- Redirect for browsers -->
  <meta http-equiv="refresh" content="0;url=${articleUrl}">
</head>
<body>
  <p>Redirecting to <a href="${articleUrl}">${article.title}</a>...</p>
</body>
</html>`;

    return new Response(html, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response("Internal server error", {
      status: 500,
      headers: corsHeaders,
    });
  }
});
