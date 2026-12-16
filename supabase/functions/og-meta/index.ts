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

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function generateHtml(data: {
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  siteName: string;
  type: string;
  author?: string;
  publishedTime?: string;
}): string {
  const { title, description, url, imageUrl, siteName, type, author, publishedTime } = data;
  
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  
  <!-- Primary Meta Tags -->
  <title>${escapeHtml(title)}</title>
  <meta name="title" content="${escapeHtml(title)}">
  <meta name="description" content="${escapeHtml(description)}">
  ${author ? `<meta name="author" content="${escapeHtml(author)}">` : ""}
  
  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="${type}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:image" content="${imageUrl}">
  <meta property="og:site_name" content="${siteName}">
  ${publishedTime ? `<meta property="article:published_time" content="${publishedTime}">` : ""}
  ${author ? `<meta property="article:author" content="${escapeHtml(author)}">` : ""}
  
  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${url}">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${imageUrl}">
  
  <!-- Redirect for browsers -->
  <meta http-equiv="refresh" content="0;url=${url}">
</head>
<body>
  <p>Redirecting to <a href="${url}">${escapeHtml(title)}</a>...</p>
</body>
</html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const contentType = url.searchParams.get("type"); // article, product, seller
    const contentId = url.searchParams.get("id");
    const userAgent = req.headers.get("user-agent");

    const siteUrl = Deno.env.get("SITE_URL") || "https://www.kasantuban.web.id";
    const siteName = "Keluarga Alumni Santri An-Nidhomiyyah";
    const defaultImage = `${siteUrl}/hero-og.jpg`;

    // Determine redirect URL based on type
    const getRedirectUrl = () => {
      switch (contentType) {
        case "product":
          return `${siteUrl}/marketplace/${contentId}`;
        case "seller":
          return `${siteUrl}/marketplace/seller/${contentId}`;
        case "article":
        default:
          return `${siteUrl}/berita/${contentId}`;
      }
    };

    // If not a crawler, redirect to the actual page
    if (!isCrawler(userAgent)) {
      return new Response(null, {
        status: 302,
        headers: {
          ...corsHeaders,
          Location: getRedirectUrl(),
        },
      });
    }

    if (!contentId) {
      return new Response("Content ID required", {
        status: 400,
        headers: corsHeaders,
      });
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    let htmlResponse: string;

    switch (contentType) {
      case "product": {
        // Fetch product data
        const { data: product, error } = await supabase
          .from("alumni_products")
          .select(`
            id, title, description, price, is_free, product_type, category,
            profiles!alumni_products_owner_id_fkey(full_name),
            product_images(image_url, display_order)
          `)
          .eq("id", contentId)
          .eq("status", "active")
          .single();

        if (error || !product) {
          console.error("Product not found:", error);
          return new Response("Product not found", { status: 404, headers: corsHeaders });
        }

        const description = product.description 
          ? truncate(stripHtml(product.description), 160)
          : `${product.is_free ? "GRATIS" : `Rp ${product.price?.toLocaleString("id-ID")}`} - ${product.category}`;
        
        const sortedImages = (product.product_images as any[])?.sort((a, b) => a.display_order - b.display_order);
        const imageUrl = sortedImages?.[0]?.image_url || defaultImage;
        const sellerName = (product.profiles as any)?.full_name || "Alumni";

        htmlResponse = generateHtml({
          title: `${product.title} - ${siteName}`,
          description,
          url: `${siteUrl}/marketplace/${product.id}`,
          imageUrl,
          siteName,
          type: "product",
          author: sellerName,
        });
        break;
      }

      case "seller": {
        // Fetch seller profile and product count
        const [profileResult, productsResult] = await Promise.all([
          supabase
            .from("profiles")
            .select("id, full_name, avatar_url, tahun_masuk, tahun_keluar")
            .eq("id", contentId)
            .single(),
          supabase
            .from("alumni_products")
            .select("id", { count: "exact" })
            .eq("owner_id", contentId)
            .eq("status", "active"),
        ]);

        if (profileResult.error || !profileResult.data) {
          console.error("Seller not found:", profileResult.error);
          return new Response("Seller not found", { status: 404, headers: corsHeaders });
        }

        const seller = profileResult.data;
        const productCount = productsResult.count || 0;
        const sellerName = seller.full_name || "Alumni";
        
        let description = `Toko ${sellerName} di Marketplace Alumni KASAN`;
        if (seller.tahun_masuk) {
          description += ` - Angkatan ${seller.tahun_masuk}`;
          if (seller.tahun_keluar) {
            description += `-${seller.tahun_keluar}`;
          }
        }
        description += `. ${productCount} produk tersedia.`;

        htmlResponse = generateHtml({
          title: `Toko ${sellerName} - ${siteName}`,
          description: truncate(description, 160),
          url: `${siteUrl}/marketplace/seller/${seller.id}`,
          imageUrl: seller.avatar_url || defaultImage,
          siteName,
          type: "profile",
        });
        break;
      }

      case "article":
      default: {
        // Fetch article data
        const { data: article, error } = await supabase
          .from("articles")
          .select("id, title, content, image_url, category, author_name, created_at")
          .eq("id", contentId)
          .eq("status", "published")
          .single();

        if (error || !article) {
          console.error("Article not found:", error);
          return new Response("Article not found", { status: 404, headers: corsHeaders });
        }

        const description = truncate(stripHtml(article.content), 160);

        htmlResponse = generateHtml({
          title: `${article.title} - ${siteName}`,
          description,
          url: `${siteUrl}/berita/${article.id}`,
          imageUrl: article.image_url || defaultImage,
          siteName,
          type: "article",
          author: article.author_name || siteName,
          publishedTime: article.created_at,
        });
        break;
      }
    }

    return new Response(htmlResponse, {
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
