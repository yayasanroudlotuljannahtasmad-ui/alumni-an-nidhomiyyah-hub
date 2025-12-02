import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { 
  CreditCard, 
  Edit, 
  FileText, 
  LogOut, 
  ChevronRight 
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate("/auth");
        return;
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      setProfile(profileData);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logout berhasil",
      description: "Sampai jumpa kembali!",
    });
    navigate("/");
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

  const menuItems = [
    {
      icon: CreditCard,
      label: "Kartu Digital",
      description: "Kartu identitas alumni digital",
      path: "/dashboard/digital-card",
      available: false,
    },
    {
      icon: Edit,
      label: "Edit Data Diri",
      description: "Perbarui informasi profil Anda",
      path: "/dashboard/edit-profile",
      available: true,
    },
    {
      icon: FileText,
      label: "Riwayat Artikel Saya",
      description: "Lihat artikel yang Anda tulis",
      path: "/dashboard/my-articles",
      available: true,
    },
  ];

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
        <div className="container mx-auto px-4 py-6 max-w-2xl">
          {/* Profile Header */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={profile?.avatar_url} />
                  <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                    {getInitials(profile?.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-foreground">
                    {profile?.full_name || "Nama belum diisi"}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {profile?.tahun_masuk && profile?.tahun_keluar 
                      ? `${profile.tahun_masuk} - ${profile.tahun_keluar}`
                      : profile?.tahun_masuk 
                      ? `Masuk: ${profile.tahun_masuk}`
                      : "Tahun belum diisi"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {profile?.job || "Pekerjaan belum diisi"}
                  </p>
                  {profile?.is_verified === false && (
                    <p className="text-xs text-yellow-600 mt-1">
                      ⏳ Menunggu verifikasi admin
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Menu Items */}
          <div className="space-y-2 mb-6">
            {menuItems.map((item) => (
              <Card
                key={item.path}
                className={`${
                  item.available 
                    ? "cursor-pointer hover:shadow-md transition-shadow" 
                    : "opacity-50 cursor-not-allowed"
                }`}
                onClick={() => item.available && navigate(item.path)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <item.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">
                        {item.label}
                        {!item.available && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            (Segera Hadir)
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                    {item.available && (
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Logout Button */}
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow border-destructive/20"
            onClick={handleLogout}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                  <LogOut className="h-5 w-5 text-destructive" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-destructive">Keluar</h3>
                  <p className="text-sm text-muted-foreground">
                    Logout dari akun Anda
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
};

export default Profile;
