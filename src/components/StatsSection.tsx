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
    },
    {
      icon: BookOpen,
      value: loading ? "..." : `${stats.articles}`,
      label: "Artikel & Berita",
      color: "text-gold",
    },
    {
      icon: Calendar,
      value: loading ? "..." : `${stats.events}`,
      label: "Galeri Kegiatan",
      color: "text-primary",
    },
    {
      icon: Heart,
      value: "100%",
      label: "Komitmen Ukhuwah",
      color: "text-gold",
    },
  ];

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
            Keluarga yang Terus Bertumbuh
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Angka-angka ini adalah bukti semangat para alumni untuk tetap hadir
            dan berkontribusi.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {displayStats.map((stat, index) => (
            <div
              key={index}
              className="text-center p-6 rounded-xl bg-card hover:shadow-lg transition-shadow"
            >
              <div className="inline-flex p-4 rounded-full bg-emeraldLight mb-4">
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className="text-3xl font-bold text-foreground mb-2">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
