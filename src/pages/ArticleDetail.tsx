import { useEffect, useState, useMemo } from "react";
import DOMPurify from "dompurify";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, Tag, ArrowLeft, User, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface Article {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  category: string;
  author_name: string | null;
  created_at: string;
}

// Helper function to strip HTML and create excerpt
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

const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchArticle();
    }
  }, [id]);

  const fetchArticle = async () => {
    try {
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .eq("id", id)
        .eq("status", "published")
        .single();

      if (error) throw error;
      setArticle(data);
    } catch (error) {
      console.error("Error fetching article:", error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryLabel = (category: string) => {
    const labels: { [key: string]: string } = {
      berita: "Berita",
      opini: "Opini",
      kajian: "Kajian",
      fiqh: "Fiqh",
      tafsir: "Tafsir",
      hadits: "Hadits",
      akhlak: "Akhlak",
      "kabar-alumni": "Kabar Alumni",
    };
    return labels[category] || category;
  };

  // Generate SEO meta data
  const seoData = useMemo(() => {
    if (!article) return null;
    
    const description = truncate(stripHtml(article.content), 160);
    const siteUrl = "https://www.kasantuban.web.id";
    const articleUrl = `${siteUrl}/berita/${article.id}`;
    const imageUrl = article.image_url || `${siteUrl}/hero-og.jpg`;
    const siteName = "Keluarga Alumni Santri An-Nidhomiyyah";
    
    return {
      title: `${article.title} - ${siteName}`,
      description,
      url: articleUrl,
      image: imageUrl,
      siteName,
      author: article.author_name || siteName,
      publishedTime: article.created_at,
    };
  }, [article]);

  if (loading) {
  return (
    <div className="min-h-screen flex flex-col">
      {seoData && (
        <Helmet>
          <title>{seoData.title}</title>
          <meta name="title" content={seoData.title} />
          <meta name="description" content={seoData.description} />
          <meta name="author" content={seoData.author} />
          
          {/* Open Graph / Facebook */}
          <meta property="og:type" content="article" />
          <meta property="og:url" content={seoData.url} />
          <meta property="og:title" content={article?.title} />
          <meta property="og:description" content={seoData.description} />
          <meta property="og:image" content={seoData.image} />
          <meta property="og:site_name" content={seoData.siteName} />
          <meta property="article:published_time" content={seoData.publishedTime} />
          <meta property="article:author" content={seoData.author} />
          
          {/* Twitter */}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:url" content={seoData.url} />
          <meta name="twitter:title" content={article?.title} />
          <meta name="twitter:description" content={seoData.description} />
          <meta name="twitter:image" content={seoData.image} />
        </Helmet>
      )}
      <Navbar />
        <main className="flex-1 py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            <Skeleton className="h-8 w-32 mb-6" />
            <Skeleton className="h-12 w-full mb-4" />
            <Skeleton className="h-6 w-48 mb-6" />
            <Skeleton className="h-96 w-full mb-8" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Artikel tidak ditemukan</h2>
            <Button onClick={() => navigate("/berita")}>
              Kembali ke Berita
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-8 md:py-12 bg-background">
        <article className="container mx-auto px-4 max-w-4xl">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-primary transition-colors">
              Beranda
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link to="/berita" className="hover:text-primary transition-colors">
              Berita
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground font-medium">
              {getCategoryLabel(article.category)}
            </span>
          </nav>

          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Kembali
          </Button>

          {/* Article Title */}
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
            {article.title}
          </h1>

          {/* Metadata Row with Icons */}
          <div className="flex items-center gap-6 mb-8 flex-wrap text-sm">
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-primary" />
              <span className="font-medium text-primary">{getCategoryLabel(article.category)}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4 text-primary" />
              <span>{new Date(article.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric"
              })}</span>
            </div>
            {article.author_name && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <User className="h-4 w-4 text-primary" />
                <span>Oleh: <span className="font-medium text-foreground">{article.author_name}</span></span>
              </div>
            )}
          </div>

          {/* Featured Image */}
          {article.image_url && (
            <div className="mb-8 rounded-lg overflow-hidden shadow-lg">
              <img
                src={article.image_url}
                alt={article.title}
                className="w-full h-auto max-h-[500px] object-cover"
              />
            </div>
          )}

          {/* Article Content */}
          <div 
            className="prose prose-lg max-w-none prose-headings:text-foreground prose-p:text-foreground prose-strong:text-foreground prose-li:text-foreground prose-a:text-primary"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(article.content) }}
          />
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default ArticleDetail;
