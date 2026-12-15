import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

interface Article {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  category: string;
  status: string;
  created_at: string;
  author_id: string;
  author_name: string | null;
}

export default function AdminContent() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "berita",
    status: "published",
    author_name: "",
    image: null as File | null,
  });

  useEffect(() => {
    fetchArticles();
    loadCurrentUserProfile();
  }, []);

  const loadCurrentUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .single();
        
        if (profile?.full_name) {
          setFormData(prev => ({ ...prev, author_name: profile.full_name }));
        }
      }
    } catch (error) {
      console.error("Error loading user profile:", error);
    }
  };

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from("articles")
        .select("*")
        .order("created_at", { ascending: false });

      setArticles(data || []);
    } catch (error) {
      console.error("Error fetching articles:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    const { error } = await supabase
      .from("articles")
      .update({ status: "published" })
      .eq("id", id);

    if (error) {
      toast.error("Gagal menyetujui artikel");
      return;
    }
    toast.success("Artikel berhasil disetujui");
    fetchArticles();
  };

  const handleImageUpload = async (file: File) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError, data } = await supabase.storage
      .from("articles")
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from("articles")
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      let imageUrl = editingArticle?.image_url || null;
      if (formData.image) {
        imageUrl = await handleImageUpload(formData.image);
      }

      if (editingArticle) {
        // Update existing article
        const { error } = await supabase
          .from("articles")
          .update({
            title: formData.title,
            content: formData.content,
            category: formData.category,
            status: formData.status,
            author_name: formData.author_name,
            image_url: imageUrl,
          })
          .eq("id", editingArticle.id);

        if (error) throw error;
        toast.success("Artikel berhasil diperbarui");
      } else {
        // Create new article
        const { error } = await supabase.from("articles").insert({
          title: formData.title,
          content: formData.content,
          category: formData.category,
          status: formData.status,
          author_name: formData.author_name,
          image_url: imageUrl,
          author_id: user.id,
        });

        if (error) throw error;
        toast.success("Artikel berhasil ditambahkan");
      }

      setDialogOpen(false);
      setEditingArticle(null);
      
      // Reset form with current user's name
      const { data: profileData } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();
      
      setFormData({
        title: "",
        content: "",
        category: "berita",
        status: "published",
        author_name: profileData?.full_name || "",
        image: null,
      });
      fetchArticles();
    } catch (error) {
      console.error("Error saving article:", error);
      toast.error(editingArticle ? "Gagal memperbarui artikel" : "Gagal menambahkan artikel");
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (article: Article) => {
    setEditingArticle(article);
    setFormData({
      title: article.title,
      content: article.content,
      category: article.category,
      status: article.status,
      author_name: article.author_name || "",
      image: null,
    });
    setDialogOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setArticleToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!articleToDelete) return;

    try {
      const { error } = await supabase
        .from("articles")
        .delete()
        .eq("id", articleToDelete);

      if (error) throw error;

      toast.success("Artikel berhasil dihapus");
      fetchArticles();
    } catch (error) {
      console.error("Error deleting article:", error);
      toast.error("Gagal menghapus artikel");
    } finally {
      setDeleteDialogOpen(false);
      setArticleToDelete(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Manajemen Konten</h1>
          <p className="text-muted-foreground">Kelola berita dan artikel</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={async (open) => {
          setDialogOpen(open);
          if (!open) {
            setEditingArticle(null);
            const { data: { user } } = await supabase.auth.getUser();
            let defaultAuthorName = "";
            if (user) {
              const { data: profile } = await supabase
                .from("profiles")
                .select("full_name")
                .eq("id", user.id)
                .single();
              defaultAuthorName = profile?.full_name || "";
            }
            
            setFormData({
              title: "",
              content: "",
              category: "berita",
              status: "published",
              author_name: defaultAuthorName,
              image: null,
            });
          }
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Tambah Artikel
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingArticle ? "Edit Artikel" : "Tambah Artikel Baru"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Judul</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="author_name">Nama Penulis</Label>
                <Input
                  id="author_name"
                  value={formData.author_name}
                  onChange={(e) => setFormData({ ...formData, author_name: e.target.value })}
                  placeholder="Nama penulis atau Redaksi"
                />
              </div>
              <div>
                <Label htmlFor="category">Kategori</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="berita">Berita</SelectItem>
                    <SelectItem value="opini">Opini</SelectItem>
                    <SelectItem value="kajian">Kajian</SelectItem>
                    <SelectItem value="fiqh">Fiqh</SelectItem>
                    <SelectItem value="tafsir">Tafsir</SelectItem>
                    <SelectItem value="hadits">Hadits</SelectItem>
                    <SelectItem value="akhlak">Akhlak</SelectItem>
                    <SelectItem value="kabar-alumni">Kabar Alumni</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="image">Gambar</Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
                />
              </div>
              <div>
                <Label htmlFor="content">Konten</Label>
                <ReactQuill
                  theme="snow"
                  value={formData.content}
                  onChange={(content) => setFormData({ ...formData, content })}
                  className="bg-background rounded-md"
                  modules={{
                    toolbar: [
                      [{ 'header': [1, 2, 3, false] }],
                      ['bold', 'italic', 'underline', 'strike'],
                      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                      ['blockquote', 'link'],
                      ['clean']
                    ],
                  }}
                />
              </div>
              <Button type="submit" disabled={uploading} className="w-full">
                {uploading ? "Menyimpan..." : editingArticle ? "Perbarui" : "Simpan"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="all">Semua ({articles.length})</TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({articles.filter(a => a.status === "pending").length})
          </TabsTrigger>
          <TabsTrigger value="published">Published</TabsTrigger>
          <TabsTrigger value="draft">Draft</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-4">
        {(() => {
          const filteredArticles = activeTab === "all" 
            ? articles 
            : articles.filter(a => a.status === activeTab);

          return filteredArticles.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                Belum ada artikel
              </CardContent>
            </Card>
          ) : (
            filteredArticles.map((article) => (
              <Card key={article.id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    {article.image_url && (
                      <img
                        src={article.image_url}
                        alt={article.title}
                        className="w-24 h-24 object-cover rounded"
                      />
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{article.title}</h3>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline">{article.category}</Badge>
                        <Badge variant={
                          article.status === "published" ? "default" : 
                          article.status === "pending" ? "secondary" : "outline"
                        }>
                          {article.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(article.created_at).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      {article.status === "pending" && (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleApprove(article.id)}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(article)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteClick(article.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          );
        })()}
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Artikel</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus artikel ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
