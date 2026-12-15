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
      value: "2026-2029",
      label: "Masa Khidmat Pengurus",
      color: "text-gold",
      show: true,
    },
  ].filter((item) => item.show);

  return (
    <section className="py-10 sm:py-14 bg-background border-y border-border/60">
      <div className="container mx-auto px-4 max-w-5xl">
        <div
          className={`grid grid-cols-2 ${
            displayStats.length === 2
              ? "max-w-xl mx-auto"
              : displayStats.length === 3
                ? "md:grid-cols-3"
                : "md:grid-cols-4"
          } gap-3 sm:gap-5`}
        >
          {displayStats.map((stat, index) => (
            <div
              key={index}
              className="p-4 sm:p-5 rounded-lg border border-border bg-card flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs sm:text-sm text-muted-foreground font-medium">
                  {stat.label}
                </span>
                <stat.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${stat.color} flex-shrink-0`} />
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
