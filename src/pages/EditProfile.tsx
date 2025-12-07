import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Camera, Loader2, Info } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";

const EditProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [userId, setUserId] = useState<string>("");
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [profile, setProfile] = useState({
    full_name: "",
    tahun_masuk: "",
    tahun_keluar: "",
    job: "",
    phone: "",
    address: "",
    avatar_url: "",
  });

  useEffect(() => {
    // Check if redirected from onboarding
    if (location.state?.onboarding) {
      setIsOnboarding(true);
    }
    checkAuth();
  }, [location.state]);

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate("/auth");
        return;
      }

      setUserId(session.user.id);

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profileData) {
        setProfile({
          full_name: profileData.full_name || "",
          tahun_masuk: profileData.tahun_masuk?.toString() || "",
          tahun_keluar: profileData.tahun_keluar?.toString() || "",
          job: profileData.job || "",
          phone: profileData.phone || "",
          address: profileData.address || "",
          avatar_url: profileData.avatar_url || "",
        });
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      const file = event.target.files?.[0];
      if (!file) return;

      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      setProfile(prev => ({ ...prev, avatar_url: publicUrl }));

      toast({
        title: "Avatar berhasil diupload",
        description: "Jangan lupa klik Simpan untuk menyimpan perubahan",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const { error } = await supabase
        .from('profiles')
      .update({
        full_name: profile.full_name,
        tahun_masuk: profile.tahun_masuk ? parseInt(profile.tahun_masuk) : null,
        tahun_keluar: profile.tahun_keluar ? parseInt(profile.tahun_keluar) : null,
        job: profile.job,
        phone: profile.phone,
        address: profile.address,
        avatar_url: profile.avatar_url,
      })
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Profil berhasil diperbarui",
        description: "Data Anda telah disimpan",
      });

      navigate("/dashboard");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 pb-20 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-serif font-bold text-primary">Edit Profil</h1>
            <Button variant="outline" onClick={() => navigate("/dashboard")}>
              Kembali
            </Button>
          </div>

          {isOnboarding && (
            <Alert className="border-blue-500 bg-blue-50 dark:bg-blue-950/20">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800 dark:text-blue-200">
                <strong>Selamat Datang!</strong> Mohon lengkapi <strong>Nama Lengkap</strong>, <strong>Tahun Masuk</strong>, dan <strong>No HP</strong> agar Admin dapat memverifikasi keanggotaan Anda.
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Informasi Pribadi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar Upload */}
              <div className="flex flex-col items-center space-y-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={profile.avatar_url} />
                  <AvatarFallback className="text-2xl">
                    {profile.full_name?.charAt(0) || "?"}
                  </AvatarFallback>
                </Avatar>
                <Label htmlFor="avatar-upload" className="cursor-pointer">
                  <div className="flex items-center gap-2 text-sm text-primary hover:underline">
                    <Camera className="h-4 w-4" />
                    {uploading ? "Mengupload..." : "Ubah Foto"}
                  </div>
                  <Input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                    disabled={uploading}
                  />
                </Label>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="full_name">Nama Lengkap</Label>
                  <Input
                    id="full_name"
                    value={profile.full_name}
                    onChange={(e) => setProfile(prev => ({ ...prev, full_name: e.target.value }))}
                    placeholder="Nama lengkap Anda"
                  />
                </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="tahun_masuk">Tahun Masuk</Label>
                  <Input
                    id="tahun_masuk"
                    type="number"
                    value={profile.tahun_masuk}
                    onChange={(e) => setProfile(prev => ({ ...prev, tahun_masuk: e.target.value }))}
                    placeholder="Contoh: 2015"
                  />
                </div>
                <div>
                  <Label htmlFor="tahun_keluar">Tahun Keluar</Label>
                  <Input
                    id="tahun_keluar"
                    type="number"
                    value={profile.tahun_keluar}
                    onChange={(e) => setProfile(prev => ({ ...prev, tahun_keluar: e.target.value }))}
                    placeholder="Contoh: 2021"
                  />
                </div>
              </div>

                <div>
                  <Label htmlFor="job">Pekerjaan</Label>
                  <Input
                    id="job"
                    value={profile.job}
                    onChange={(e) => setProfile(prev => ({ ...prev, job: e.target.value }))}
                    placeholder="Pekerjaan saat ini"
                  />
                </div>

                <div>
                  <Label htmlFor="phone">No. HP (WhatsApp)</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="08xx xxxx xxxx"
                  />
                </div>

                <div>
                  <Label htmlFor="address">Alamat Domisili</Label>
                  <Textarea
                    id="address"
                    value={profile.address}
                    onChange={(e) => setProfile(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="Alamat lengkap Anda"
                    rows={3}
                  />
                </div>
              </div>

              <Button 
                onClick={handleSave} 
                disabled={saving}
                className="w-full"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan"
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
};

export default EditProfile;
