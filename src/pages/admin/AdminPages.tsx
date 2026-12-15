import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

interface Page {
  id: string;
  title: string;
  slug: string;
  category: 'about' | 'services' | 'programs';
  content: string;
  is_published: boolean;
  created_at: string;
}

const categoryLabels = {
  about: "Tentang Kasan",
  services: "Layanan",
  programs: "Program",
};

export default function AdminPages() {
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    id: "",
    title: "",
    slug: "",
    category: "about" as 'about' | 'services' | 'programs',
    content: "",
    is_published: true,
  });

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      const { data, error } = await supabase
        .from("pages")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPages(data || []);
    } catch (error) {
      console.error("Error fetching pages:", error);
      toast.error("Gagal memuat halaman");
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleTitleChange = (title: string) => {
    setFormData({
      ...formData,
      title,
      slug: formData.id ? formData.slug : generateSlug(title),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.slug || !formData.content) {
      toast.error("Mohon lengkapi semua field");
      return;
    }

    try {
      if (formData.id) {
        const { error } = await supabase
          .from("pages")
          .update({
            title: formData.title,
            slug: formData.slug,
            category: formData.category,
            content: formData.content,
            is_published: formData.is_published,
          })
          .eq("id", formData.id);

        if (error) throw error;
        toast.success("Halaman berhasil diperbarui");
      } else {
        const { error } = await supabase.from("pages").insert([
          {
            title: formData.title,
            slug: formData.slug,
            category: formData.category,
            content: formData.content,
            is_published: formData.is_published,
          },
        ]);

        if (error) throw error;
        toast.success("Halaman berhasil dibuat");
      }

      setDialogOpen(false);
      resetForm();
      fetchPages();
    } catch (error: any) {
      console.error("Error saving page:", error);
      if (error.code === '23505') {
        toast.error("Slug sudah digunakan, gunakan slug yang berbeda");
      } else {
        toast.error("Gagal menyimpan halaman");
      }
    }
  };

  const handleEdit = (page: Page) => {
    setFormData({
      id: page.id,
      title: page.title,
      slug: page.slug,
      category: page.category,
      content: page.content,
      is_published: page.is_published,
    });
    setDialogOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setPageToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!pageToDelete) return;

    try {
      const { error } = await supabase
        .from("pages")
        .delete()
        .eq("id", pageToDelete);

      if (error) throw error;

      toast.success("Halaman berhasil dihapus");
      fetchPages();
    } catch (error) {
      console.error("Error deleting page:", error);
      toast.error("Gagal menghapus halaman");
    } finally {
      setDeleteDialogOpen(false);
      setPageToDelete(null);
    }
  };

  const resetForm = () => {
    setFormData({
      id: "",
      title: "",
      slug: "",
      category: "about",
      content: "",
      is_published: true,
    });
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Manajemen Halaman</h1>
          <p className="text-muted-foreground">Kelola konten halaman statis website</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Halaman
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {formData.id ? "Edit Halaman" : "Tambah Halaman Baru"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Judul Halaman</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Contoh: Visi Misi"
                  required
                />
              </div>

              <div>
                <Label htmlFor="slug">Slug (URL)</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="visi-misi"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">
                  URL: /p/{formData.slug || "slug-halaman"}
                </p>
              </div>

              <div>
                <Label htmlFor="category">Kategori</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value: 'about' | 'services' | 'programs') =>
                    setFormData({ ...formData, category: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="about">Tentang Kasan</SelectItem>
                    <SelectItem value="services">Layanan</SelectItem>
                    <SelectItem value="programs">Program</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_published"
                  checked={formData.is_published}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, is_published: checked })
                  }
                />
                <Label htmlFor="is_published">Publikasikan</Label>
              </div>

              <div>
                <Label>Konten</Label>
                <ReactQuill
                  theme="snow"
                  value={formData.content}
                  onChange={(value) => setFormData({ ...formData, content: value })}
                  className="bg-background"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false);
                    resetForm();
                  }}
                >
                  Batal
                </Button>
                <Button type="submit">
                  {formData.id ? "Perbarui" : "Buat"} Halaman
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {pages.map((page) => (
          <Card key={page.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{page.title}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    /p/{page.slug}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(page)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteClick(page.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="outline">{categoryLabels[page.category]}</Badge>
                <Badge variant={page.is_published ? "default" : "secondary"}>
                  {page.is_published ? "Dipublikasikan" : "Draft"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {pages.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Belum ada halaman. Buat halaman pertama Anda!</p>
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Halaman</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus halaman ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
