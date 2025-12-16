import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Upload, ImageIcon, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface HeroSetting {
  id: string;
  image_url: string;
  title: string | null;
  subtitle: string | null;
  is_active: boolean;
  created_at: string;
}

export default function AdminHero() {
  const [heroSettings, setHeroSettings] = useState<HeroSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchHeroSettings();
  }, []);

  const fetchHeroSettings = async () => {
    try {
      const { data, error } = await supabase
        .from("hero_settings")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setHeroSettings(data || []);
    } catch (error) {
      console.error("Error fetching hero settings:", error);
      toast.error("Gagal memuat data hero");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("File harus berupa gambar");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran file maksimal 5MB");
      return;
    }

    setUploading(true);

    try {
      // Upload image to storage
      const fileExt = file.name.split(".").pop();
      const fileName = `hero-${Date.now()}.${fileExt}`;
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from("hero")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("hero")
        .getPublicUrl(filePath);

      // Deactivate all existing hero images
      await supabase
        .from("hero_settings")
        .update({ is_active: false })
        .neq("id", "00000000-0000-0000-0000-000000000000"); // Update all

      // Insert new hero setting
      const { error: insertError } = await supabase
        .from("hero_settings")
        .insert({
          image_url: urlData.publicUrl,
          is_active: true,
        });

      if (insertError) throw insertError;

      toast.success("Hero image berhasil diupload");
      fetchHeroSettings();
    } catch (error) {
      console.error("Error uploading hero image:", error);
      toast.error("Gagal mengupload gambar");
    } finally {
      setUploading(false);
      // Reset input
      e.target.value = "";
    }
  };

  const handleSetActive = async (id: string) => {
    try {
      // Deactivate all
      await supabase
        .from("hero_settings")
        .update({ is_active: false })
        .neq("id", "00000000-0000-0000-0000-000000000000");

      // Activate selected
      const { error } = await supabase
        .from("hero_settings")
        .update({ is_active: true })
        .eq("id", id);

      if (error) throw error;

      toast.success("Hero image aktif berhasil diubah");
      fetchHeroSettings();
    } catch (error) {
      console.error("Error setting active hero:", error);
      toast.error("Gagal mengubah hero aktif");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const heroToDelete = heroSettings.find((h) => h.id === deleteId);
      
      // Delete from storage
      if (heroToDelete) {
        const fileName = heroToDelete.image_url.split("/").pop();
        if (fileName) {
          await supabase.storage.from("hero").remove([fileName]);
        }
      }

      // Delete from database
      const { error } = await supabase
        .from("hero_settings")
        .delete()
        .eq("id", deleteId);

      if (error) throw error;

      toast.success("Hero image berhasil dihapus");
      fetchHeroSettings();
    } catch (error) {
      console.error("Error deleting hero:", error);
      toast.error("Gagal menghapus hero image");
    } finally {
      setDeleteId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Hero Image</h1>
          <p className="text-muted-foreground">
            Kelola gambar banner utama di halaman depan website
          </p>
        </div>
        <div>
          <Label htmlFor="hero-upload" className="cursor-pointer">
            <div className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors">
              <Upload className="h-4 w-4" />
              {uploading ? "Mengupload..." : "Upload Gambar Baru"}
            </div>
          </Label>
          <Input
            id="hero-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
            disabled={uploading}
          />
        </div>
      </div>

      {heroSettings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Belum ada hero image. Upload gambar pertama Anda.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {heroSettings.map((hero) => (
            <Card
              key={hero.id}
              className={`overflow-hidden ${
                hero.is_active ? "ring-2 ring-primary" : ""
              }`}
            >
              <div className="relative aspect-video">
                <img
                  src={hero.image_url}
                  alt="Hero preview"
                  className="w-full h-full object-cover"
                />
                {hero.is_active && (
                  <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                    Aktif
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <div className="flex gap-2">
                  {!hero.is_active && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleSetActive(hero.id)}
                    >
                      Set Aktif
                    </Button>
                  )}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteId(hero.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {new Date(hero.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Hero Image</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus hero image ini? Tindakan ini
              tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}