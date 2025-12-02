import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, User, Tag } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { stripHtml } from "@/lib/utils";

interface Article {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  category: string;
  status: string;
  author_name: string | null;
  created_at: string;
}

const Berita = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from("articles")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      setArticles(data || []);
    } catch (error) {
      console.error("Error fetching articles:", error);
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

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="hero-gradient text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Berita & Artikel
            </h1>
            <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
              Informasi terkini seputar kegiatan pesantren, artikel alumni, dan update terbaru
            </p>
          </div>
        </section>

        {/* News Grid */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i}>
                    <Skeleton className="h-48 w-full" />
                    <CardHeader>
                      <Skeleton className="h-6 w-3/4" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : articles.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">Belum ada artikel yang dipublikasikan</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map((item) => (
                  <Card
                    key={item.id}
                    className="overflow-hidden hover:shadow-xl transition-shadow group"
                  >
                    {item.image_url ? (
                      <div className="h-48 relative overflow-hidden">
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                        <div className="absolute top-4 left-4">
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-gold text-primary text-xs font-semibold rounded-full">
                            <Tag className="h-3 w-3" />
                            {getCategoryLabel(item.category)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="h-48 bg-gradient-to-br from-primary to-primary/70 relative overflow-hidden">
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                        <div className="absolute top-4 left-4">
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-gold text-primary text-xs font-semibold rounded-full">
                            <Tag className="h-3 w-3" />
                            {getCategoryLabel(item.category)}
                          </span>
                        </div>
                      </div>
                    )}
                  
                    <CardHeader className="pb-3">
                      <h3 className="text-xl font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {item.title}
                      </h3>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      <p className="text-muted-foreground text-sm line-clamp-3">
                        {stripHtml(item.content).substring(0, 150)}...
                      </p>
                      
                      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t gap-2">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(item.created_at).toLocaleDateString("id-ID")}</span>
                        </div>
                        {item.author_name && (
                          <span className="text-xs">Oleh: {item.author_name}</span>
                        )}
                      </div>
                      
                      <Link to={`/berita/${item.id}`} className="block">
                        <Button variant="ghost" className="w-full hover:text-primary">
                          Baca Selengkapnya
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default Berita;
