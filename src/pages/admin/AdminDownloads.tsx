import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Download,
  Edit,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Lock,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  DOWNLOAD_CATEGORIES,
  getDownloadLinks,
  type DownloadItem,
  type DownloadVisibility,
} from "@/lib/downloads";

interface FormState {
  title: string;
  description: string;
  category: string;
  period_year: string;
  file_url: string;
  file_size: string;
  visibility: DownloadVisibility;
  is_published: boolean;
}

const EMPTY_FORM: FormState = {
  title: "",
  description: "",
  category: "LPJ Kegiatan",
  period_year: new Date().getFullYear().toString(),
  file_url: "",
  file_size: "",
  visibility: "public",
  is_published: true,
};

export default function AdminDownloads() {
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | DownloadVisibility>("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DownloadItem | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<DownloadItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("downloads")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setItems((data || []) as DownloadItem[]);
    } catch (err) {
      console.error("Failed to load downloads:", err);
      toast.error("Gagal memuat daftar dokumen");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (visibilityFilter !== "all" && item.visibility !== visibilityFilter) {
        return false;
      }
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          (item.description || "").toLowerCase().includes(q) ||
          (item.period_year || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, search, categoryFilter, visibilityFilter]);

  const openCreate = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (item: DownloadItem) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      description: item.description || "",
      category: item.category,
      period_year: item.period_year || "",
      file_url: item.file_url,
      file_size: item.file_size || "",
      visibility: item.visibility,
      is_published: item.is_published,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error("Judul dokumen wajib diisi");
      return;
    }
    if (!form.file_url.trim()) {
      toast.error("Link Google Drive atau URL file wajib diisi");
      return;
    }

    setSaving(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        category: form.category,
        period_year: form.period_year.trim() || null,
        file_url: form.file_url.trim(),
        file_size: form.file_size.trim() || null,
        visibility: form.visibility,
        is_published: form.is_published,
      };

      if (editingItem) {
        const { error } = await supabase
          .from("downloads")
          .update(payload)
          .eq("id", editingItem.id);
        if (error) throw error;
        toast.success("Dokumen diperbarui");
      } else {
        const { error } = await supabase.from("downloads").insert({
          ...payload,
          created_by: user?.id || null,
        });
        if (error) throw error;
        toast.success("Dokumen ditambahkan");
      }

      setDialogOpen(false);
      await fetchItems();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan dokumen"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item: DownloadItem) => {
    setTogglingId(item.id);
    const next = !item.is_published;
    try {
      const { error } = await supabase
        .from("downloads")
        .update({ is_published: next })
        .eq("id", item.id);
      if (error) throw error;
      setItems((prev) =>
        prev.map((d) => (d.id === item.id ? { ...d, is_published: next } : d))
      );
      toast.success(next ? "Dokumen dipublish" : "Dokumen dijadikan draft");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengubah status");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await supabase
        .from("downloads")
        .delete()
        .eq("id", deleteTarget.id);
      if (error) throw error;
      setItems((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      toast.success("Dokumen dihapus");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menghapus");
    } finally {
      setDeleting(false);
    }
  };

  const drivePreview = useMemo(
    () => (form.file_url ? getDownloadLinks(form.file_url) : null),
    [form.file_url]
  );

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Download className="h-7 w-7 text-primary" />
            Kelola Download &amp; LPJ
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tambahkan link PDF Google Drive untuk LPJ kegiatan, laporan, atau
            materi kajian.
          </p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Dokumen
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau tahun..."
            className="pl-9 pr-8"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full md:w-[190px]">
            <SelectValue placeholder="Semua Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {DOWNLOAD_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={visibilityFilter}
          onValueChange={(v) =>
            setVisibilityFilter(v as "all" | DownloadVisibility)
          }
        >
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Semua Akses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Akses</SelectItem>
            <SelectItem value="public">Publik</SelectItem>
            <SelectItem value="alumni">Khusus Alumni</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-2">
            <FileText className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">
              {items.length === 0
                ? "Belum ada dokumen. Klik 'Tambah Dokumen' untuk menambahkan LPJ atau file PDF."
                : "Tidak ada dokumen yang cocok dengan filter."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const links = getDownloadLinks(item.file_url);
            return (
              <Card key={item.id}>
                <CardContent className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-base truncate">
                        {item.title}
                      </h3>
                      <Badge variant="outline">{item.category}</Badge>
                      {item.period_year && (
                        <Badge variant="secondary">{item.period_year}</Badge>
                      )}
                      <Badge
                        variant={
                          item.visibility === "public" ? "default" : "secondary"
                        }
                        className="gap-1"
                      >
                        {item.visibility === "public" ? (
                          <>
                            <Globe className="h-3 w-3" /> Publik
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" /> Khusus Alumni
                          </>
                        )}
                      </Badge>
                    </div>
                    {item.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {item.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span>{item.download_count}x diunduh</span>
                      {item.file_size && <span>Ukuran: {item.file_size}</span>}
                      {links.isGoogleDrive && <span>Google Drive PDF</span>}
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-2 pt-2 md:pt-0 border-t md:border-t-0">
                    <div className="flex items-center gap-2 mr-2">
                      <Switch
                        checked={item.is_published}
                        disabled={togglingId === item.id}
                        onCheckedChange={() => handleTogglePublish(item)}
                      />
                      <span className="text-xs font-medium">
                        {item.is_published ? "Publish" : "Draft"}
                      </span>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        window.open(links.previewUrl, "_blank", "noopener")
                      }
                      title="Preview file"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(item)}
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(item)}
                      title="Hapus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit Dokumen" : "Tambah Dokumen Baru"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="dl-title">Judul Dokumen *</Label>
              <Input
                id="dl-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Contoh: LPJ Haul ke-IV 2025"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Kategori</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOWNLOAD_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dl-year">Tahun / Periode</Label>
                <Input
                  id="dl-year"
                  value={form.period_year}
                  onChange={(e) =>
                    setForm({ ...form, period_year: e.target.value })
                  }
                  placeholder="2026"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dl-url">Link Google Drive / URL File *</Label>
              <Input
                id="dl-url"
                value={form.file_url}
                onChange={(e) => setForm({ ...form, file_url: e.target.value })}
                placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
              />
              {drivePreview?.isGoogleDrive && (
                <p className="text-xs text-primary">
                  Link Google Drive terdeteksi: tombol Preview &amp; Unduh
                  Langsung akan dibuat otomatis.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Akses Dokumen</Label>
                <Select
                  value={form.visibility}
                  onValueChange={(v) =>
                    setForm({ ...form, visibility: v as DownloadVisibility })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">
                      Publik (Semua Pengunjung)
                    </SelectItem>
                    <SelectItem value="alumni">
                      Khusus Alumni (Harus Login)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dl-size">Ukuran File (Opsional)</Label>
                <Input
                  id="dl-size"
                  value={form.file_size}
                  onChange={(e) =>
                    setForm({ ...form, file_size: e.target.value })
                  }
                  placeholder="Contoh: 2.4 MB"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dl-desc">Keterangan Singkat</Label>
              <Textarea
                id="dl-desc"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Ringkasan isi LPJ atau dokumen..."
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <Switch
                checked={form.is_published}
                onCheckedChange={(v) => setForm({ ...form, is_published: v })}
              />
              <Label>Langsung Publish</Label>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={saving}
            >
              Batal
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingItem ? "Simpan Perubahan" : "Simpan Dokumen"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Dokumen?</AlertDialogTitle>
            <AlertDialogDescription>
              Dokumen &ldquo;{deleteTarget?.title}&rdquo; akan dihapus dari
              daftar download (file di Google Drive tetap aman).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
