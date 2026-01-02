import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import AnnouncementsList from "@/components/AnnouncementsList";
import AlumniFinanceWidget from "@/components/AlumniFinanceWidget";
import { Users, TrendingUp, Calendar, DollarSign, Newspaper, Megaphone } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

interface LatestArticle {
  id: string;
  title: string;
  category: string;
  created_at: string;
}

interface LatestAnnouncement {
  id: string;
  title: string;
  created_at: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    alumni: 0,
    articles: 0,
    events: 0,
  });
  const [generalBalance, setGeneralBalance] = useState(0);
  const [haulBalance, setHaulBalance] = useState(0);
  const [latestArticles, setLatestArticles] = useState<LatestArticle[]>([]);
  const [latestAnnouncements, setLatestAnnouncements] = useState<LatestAnnouncement[]>([]);

  useEffect(() => {
    checkAuth();
    fetchStats();
    fetchFinancialBalance();
    fetchLatestInfo();
  }, []);

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate("/auth");
        return;
      }

      // Fetch user profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      setProfile(profileData);

      // Check if profile is incomplete - redirect to edit profile
      if (profileData && (!profileData.full_name || !profileData.tahun_masuk)) {
        navigate("/alumni/profile/edit", { state: { onboarding: true } });
        return;
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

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

      // Count gallery items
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
    }
  };

  const fetchFinancialBalance = async () => {
    try {
      // Fetch all transactions for organization balance
      const { data: records } = await supabase
        .from('transactions')
        .select('tipe, nominal, fund_type');

      if (records) {
        // Calculate Kas Umum balance
        const generalBal = records
          .filter(r => r.fund_type === 'general' || !r.fund_type) // Include legacy data
          .reduce((acc, record) => {
            return record.tipe === 'Pemasukan' 
              ? acc + Number(record.nominal)
              : acc - Number(record.nominal);
          }, 0);
        setGeneralBalance(generalBal);

        // Calculate Dana Haul balance
        const haulBal = records
          .filter(r => r.fund_type === 'haul')
          .reduce((acc, record) => {
            return record.tipe === 'Pemasukan' 
              ? acc + Number(record.nominal)
              : acc - Number(record.nominal);
          }, 0);
        setHaulBalance(haulBal);
      }
    } catch (error) {
      console.error('Error fetching financial balance:', error);
    }
  };

  const fetchLatestInfo = async () => {
    try {
      // Fetch 2 latest published articles
      const { data: articles } = await supabase
        .from('articles')
        .select('id, title, category, created_at')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(2);

      if (articles) {
        setLatestArticles(articles);
      }

      // Fetch 2 latest alumni announcements
      const { data: announcements } = await supabase
        .from('announcements')
        .select('id, title, created_at')
        .in('visibility', ['alumni', 'both'])
        .order('created_at', { ascending: false })
        .limit(2);

      if (announcements) {
        setLatestAnnouncements(announcements);
      }
    } catch (error) {
      console.error('Error fetching latest info:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getInitials = (name: string | null) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 pb-20">
        <div className="container mx-auto px-4 py-6 max-w-4xl">
          {/* Welcome Section */}
          <div className="mb-6">
            <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-background border-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={profile?.avatar_url} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                      {getInitials(profile?.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold text-foreground">
                      Assalamu'alaikum, {profile?.full_name?.split(' ')[0] || "Alumni"}!
                    </h1>
                    <p className="text-sm text-muted-foreground">
                      Selamat datang kembali di platform alumni
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Verification Warning */}
          {profile?.is_verified === false && (
            <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950/10 mb-6">
              <CardContent className="pt-6">
                <p className="text-yellow-800 dark:text-yellow-200 font-medium">
                  ⚠️ Akun menunggu verifikasi admin. Anda akan dapat mengakses fitur lengkap setelah diverifikasi.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Financial Balance Widget */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {/* Kas Umum */}
            <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950/30 dark:to-emerald-900/20 border-emerald-200 dark:border-emerald-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-emerald-700 dark:text-emerald-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground mb-1">Saldo Kas Umum</p>
                    <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(generalBalance)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Dana Haul */}
            <Card className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950/30 dark:to-amber-900/20 border-amber-200 dark:border-amber-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <span className="text-xl">🕌</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground mb-1">Saldo Dana Haul</p>
                    <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">
                      {formatCurrency(haulBalance)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <Users className="h-6 w-6 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold text-foreground">{stats.alumni}</p>
                <p className="text-xs text-muted-foreground">Alumni</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <TrendingUp className="h-6 w-6 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold text-foreground">{stats.articles}</p>
                <p className="text-xs text-muted-foreground">Artikel</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <Calendar className="h-6 w-6 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold text-foreground">{stats.events}</p>
                <p className="text-xs text-muted-foreground">Kegiatan</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Info Section */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Info Terkini</CardTitle>
              <Link to="/berita" className="text-sm text-primary hover:underline">
                Lihat Semua
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {latestAnnouncements.length === 0 && latestArticles.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Belum ada info terbaru. Cek kembali nanti.
                </p>
              ) : (
                <>
                  {/* Latest Announcements */}
                  {latestAnnouncements.map((announcement) => (
                    <div key={announcement.id} className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                      <Megaphone className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-foreground truncate">{announcement.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(announcement.created_at), { addSuffix: true, locale: id })}
                        </p>
                      </div>
                    </div>
                  ))}

                  {/* Latest Articles */}
                  {latestArticles.map((article) => (
                    <Link 
                      key={article.id} 
                      to={`/berita/${article.id}`}
                      className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors block"
                    >
                      <Newspaper className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-foreground truncate">{article.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded capitalize">
                            {article.category}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(article.created_at), { addSuffix: true, locale: id })}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </>
              )}
            </CardContent>
          </Card>

          {/* Alumni Announcements */}
          <div className="mt-6">
            <AnnouncementsList visibility="alumni" limit={3} />
          </div>

          {/* Alumni Finance Widget */}
          <div className="mt-6">
            <AlumniFinanceWidget />
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
};

export default Dashboard;
