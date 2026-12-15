import { Users, BookOpen, Calendar, Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const StatsSection = () => {
  const [stats, setStats] = useState({
    alumni: 0,
    articles: 0,
    events: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Count verified alumni
      const { count: alumniCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('is_verified', true);

      // Count published articles
      const { count: articlesCount } = await supabase
        .from('articles')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'published');

      // Count gallery items (as proxy for events)
      const { count: eventsCount } = await supabase
        .from('gallery')
        .select('*', { count: 'exact', head: true });

      setStats({
        alumni: alumniCount || 0,
        articles: articlesCount || 0,
        events: eventsCount || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const displayStats = [
    {
      icon: Users,
      value: loading ? "..." : `${stats.alumni}`,
      label: "Alumni Terverifikasi",
      color: "text-primary",
      show: true,
    },
    {
      icon: BookOpen,
      value: loading ? "..." : `${stats.articles}`,
      label: "Artikel & Berita",
      color: "text-gold",
      show: loading || stats.articles > 0,
    },
    {
      icon: Calendar,
      value: loading ? "..." : `${stats.events}`,
      label: "Galeri Kegiatan",
      color: "text-primary",
      show: loading || stats.events > 0,
    },
    {
      icon: Heart,
      value: "2026–2029",
      label: "Masa Khidmat Pengurus",
      color: "text-gold",
      show: true,
    },
  ].filter((item) => item.show);

  return (
    <section className="py-10 sm:py-14 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-6 sm:mb-10">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-2 sm:mb-3">
            Keluarga yang Terus Bertumbuh
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
            Jejak kebersamaan alumni untuk terus hadir dan berkontribusi.
          </p>
        </div>
        <div
          className={`grid grid-cols-2 ${
            displayStats.length === 2
              ? "max-w-xl mx-auto"
              : displayStats.length === 3
                ? "md:grid-cols-3 max-w-4xl mx-auto"
                : "md:grid-cols-4"
          } gap-3 sm:gap-6`}
        >
          {displayStats.map((stat, index) => (
            <div
              key={index}
              className="text-center p-4 sm:p-6 rounded-xl bg-card hover:shadow-lg transition-shadow border border-primary/10"
            >
              <div className="inline-flex p-3 sm:p-4 rounded-full bg-emeraldLight mb-3">
                <stat.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${stat.color}`} />
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-foreground mb-1">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
