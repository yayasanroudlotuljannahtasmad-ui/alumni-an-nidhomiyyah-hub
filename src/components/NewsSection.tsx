import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { stripHtml } from "@/lib/utils";

interface Article {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  category: string;
  author_name: string | null;
  created_at: string;
}

const NewsSection = () => {
  const [news, setNews] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLatestNews();
  }, []);

  const fetchLatestNews = async () => {
    try {
      const { data } = await supabase
        .from("articles")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(4);

      setNews(data || []);
    } catch (error) {
      console.error("Error fetching news:", error);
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

  const heroArticle = news[0];
  const listArticles = news.slice(1);

  return (
    <section className="py-8 md:py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Header with arrow link */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            Berita & Artikel
          </h2>
          <Link 
            to="/berita" 
            className="p-2 rounded-full hover:bg-primary/10 transition-colors group"
            aria-label="Lihat semua berita"
          >
            <ArrowRight className="w-6 h-6 md:w-8 md:h-8 text-primary group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-64 w-full rounded-lg" />
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="h-20 w-20 flex-shrink-0 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : news.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Belum ada artikel yang dipublikasikan</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Hero Article (First/Latest) */}
            {heroArticle && (
              <Link to={`/berita/${heroArticle.id}`} className="block group">
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative aspect-[16/9] overflow-hidden">
                    {heroArticle.image_url ? (
                      <img
                        src={heroArticle.image_url}
                        alt={heroArticle.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary to-primary/70" />
                    )}
                    <div className="absolute top-3 left-3">
                      <span className="inline-block px-3 py-1 bg-gold text-primary text-xs font-semibold rounded-full">
                        {getCategoryLabel(heroArticle.category)}
                      </span>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="text-lg md:text-xl font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors mb-2">
                      {heroArticle.title}
                    </h3>
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
                      {stripHtml(heroArticle.content).substring(0, 100)}...
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(heroArticle.created_at).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </div>
                      {heroArticle.author_name && (
                        <span>Oleh: {heroArticle.author_name}</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )}

            {/* List Articles (Compact) */}
            <div className="space-y-3">
              {listArticles.map((item) => (
                <Link key={item.id} to={`/berita/${item.id}`} className="block group">
                  <div className="flex gap-3 p-2 rounded-lg hover:bg-background/50 transition-colors">
                    {/* Thumbnail */}
                    <div className="w-20 h-20 md:w-24 md:h-24 flex-shrink-0 rounded-lg overflow-hidden">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary to-primary/70" />
                      )}
                    </div>
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors text-sm md:text-base">
                        {item.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-primary">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(item.created_at).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default NewsSection;
