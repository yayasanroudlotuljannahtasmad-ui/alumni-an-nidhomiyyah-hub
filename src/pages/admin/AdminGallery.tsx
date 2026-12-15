import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Pencil } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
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

interface GalleryItem {
  id: string;
  image_url: string;
  caption: string | null;
  event_date: string | null;
  created_at: string;
}

export default function AdminGallery() {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    caption: "",
    event_date: "",
    image: null as File | null,
  });
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState<GalleryItem | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from("gallery")
        .select("*")
        .order("created_at", { ascending: false });

      setGallery(data || []);
    } catch (error) {
      console.error("Error fetching gallery:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("gallery")
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from("gallery")
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.image) {
      toast.error("Pilih gambar terlebih dahulu");
      return;
    }

    setUploading(true);

    try {
      const imageUrl = await handleImageUpload(formData.image);

      const { error } = await supabase.from("gallery").insert({
        image_url: imageUrl,
        caption: formData.caption || null,
        event_date: formData.event_date || null,
      });

      if (error) throw error;

      toast.success("Foto berhasil ditambahkan");
      setDialogOpen(false);
      setFormData({ caption: "", event_date: "", image: null });
      fetchGallery();
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Gagal menambahkan foto");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    
    try {
      const fileName = deleteItem.image_url.split("/").pop();
      if (fileName) {
        await supabase.storage.from("gallery").remove([fileName]);
      }

      const { error } = await supabase.from("gallery").delete().eq("id", deleteItem.id);

      if (error) throw error;

      toast.success("Foto berhasil dihapus");
      setDeleteDialogOpen(false);
      setDeleteItem(null);
      fetchGallery();
    } catch (error) {
      console.error("Error deleting image:", error);
      toast.error("Gagal menghapus foto");
    }
  };

  const handleEditCaption = async () => {
    if (!editingItem) return;

    try {
      const { error } = await supabase
        .from("gallery")
        .update({ caption: editingItem.caption })
        .eq("id", editingItem.id);

      if (error) throw error;

      toast.success("Keterangan berhasil diperbarui");
      setEditDialogOpen(false);
      setEditingItem(null);
      fetchGallery();
    } catch (error) {
      console.error("Error updating caption:", error);
      toast.error("Gagal memperbarui keterangan");
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="aspect-square" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Galeri Kegiatan</h1>
          <p className="text-muted-foreground">Kelola foto-foto kegiatan</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Upload Foto
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload Foto Kegiatan</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="image">Pilih Gambar</Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="caption">Keterangan</Label>
                <Input
                  id="caption"
                  value={formData.caption}
                  onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                  placeholder="Deskripsi foto..."
                />
              </div>
              <div>
                <Label htmlFor="date">Tanggal Kegiatan</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.event_date}
                  onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                />
              </div>
              <Button type="submit" disabled={uploading}>
                {uploading ? "Mengupload..." : "Upload"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {gallery.map((item) => (
          <div key={item.id} className="relative group">
            <img
              src={item.image_url}
              alt={item.caption || "Gallery image"}
              className="w-full aspect-square object-cover rounded-lg"
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
              <Button
                size="icon"
                variant="secondary"
                onClick={() => {
                  setEditingItem(item);
                  setEditDialogOpen(true);
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="destructive"
                onClick={() => {
                  setDeleteItem(item);
                  setDeleteDialogOpen(true);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            {item.caption && (
              <p className="text-xs mt-2 text-muted-foreground line-clamp-2">
                {item.caption}
              </p>
            )}
          </div>
        ))}
      </div>

      {gallery.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          Belum ada foto di galeri
        </div>
      )}

      {/* Edit Caption Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Keterangan Foto</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-caption">Keterangan</Label>
              <Input
                id="edit-caption"
                value={editingItem?.caption || ""}
                onChange={(e) =>
                  setEditingItem(
                    editingItem ? { ...editingItem, caption: e.target.value } : null
                  )
                }
                placeholder="Deskripsi foto..."
              />
            </div>
            <Button onClick={handleEditCaption}>Simpan</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Foto?</AlertDialogTitle>
            <AlertDialogDescription>
              Foto ini akan dihapus permanen dari galeri. Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
