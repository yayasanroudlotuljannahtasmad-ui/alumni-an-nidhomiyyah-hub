import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  ChevronLeft,
  ChevronRight,
  Copy,
  CopyPlus,
  Edit,
  ExternalLink,
  Eye,
  FileCode,
  FileCode2,
  LayoutGrid,
  List,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { slugify, type HtmlPage } from "@/lib/htmlPages";
import { isReservedSlug } from "@/lib/reservedSlugs";

const DEFAULT_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Halaman Baru</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 2rem auto; padding: 1.5rem; line-height: 1.6; }
    h1 { color: #14532d; }
  </style>
</head>
<body>
  <h1>Halo Dunia</h1>
  <p>Ini halaman HTML buatan admin. Silakan paste kode HTML lengkap Anda di editor.</p>
</body>
</html>`;

interface AdminPageRow extends HtmlPage {
  owner_name?: string | null;
}

type StatusFilter = "all" | "published" | "draft";
type SortKey = "newest" | "oldest" | "title" | "views";
type ViewMode = "grid" | "list";

const PAGE_SIZE = 12;
const VIEW_STORAGE_KEY = "kasan:admin:html_pages:view_mode";

export default function AdminHtmlPages() {
  const navigate = useNavigate();
  const [pages, setPages] = useState<AdminPageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminId, setAdminId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem(VIEW_STORAGE_KEY) as ViewMode) || "list";
    }
    return "list";
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminPageRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(VIEW_STORAGE_KEY, viewMode);
  }, [viewMode]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, sort]);

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) setAdminId(user.id);

      const { data, error } = await supabase
        .from("html_pages")
        .select("*")
        .order("updated_at", { ascending: false });

      if (error) throw error;
      const rows = (data || []) as HtmlPage[];

      const userIds = Array.from(new Set(rows.map((r) => r.user_id)));
      const ownerMap = new Map<string, string>();
      if (userIds.length > 0) {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", userIds);
        profiles?.forEach((p) => ownerMap.set(p.id, p.full_name));
      }

      setPages(
        rows.map((r) => ({
          ...r,
          owner_name: ownerMap.get(r.user_id) || "Admin",
        }))
      );
    } catch (err) {
      console.error("Failed to fetch html pages:", err);
      toast.error("Gagal memuat daftar HTML pages");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const counts = useMemo(() => {
    const published = pages.filter((p) => p.is_published).length;
    return {
      all: pages.length,
      published,
      draft: pages.length - published,
    };
  }, [pages]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = pages.filter((p) => {
      if (statusFilter === "published" && !p.is_published) return false;
      if (statusFilter === "draft" && p.is_published) return false;
      if (q) {
        return (
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          (p.owner_name || "").toLowerCase().includes(q)
        );
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sort === "newest")
        return (
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
      if (sort === "oldest")
        return (
          new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime()
        );
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "views") return b.view_count - a.view_count;
      return 0;
    });

    return list;
  }, [pages, search, statusFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const generateUniqueSlug = async (base: string): Promise<string> => {
    let candidate = slugify(base) || `halaman-${Date.now().toString().slice(-4)}`;
    if (candidate.length < 3) candidate = `${candidate}-page`;
    if (isReservedSlug(candidate)) candidate = `${candidate}-page`;

    const { data: existing } = await supabase
      .from("html_pages")
      .select("slug")
      .like("slug", `${candidate}%`);

    const taken = new Set((existing || []).map((r) => r.slug));
    if (!taken.has(candidate)) return candidate;

    let i = 2;
    while (taken.has(`${candidate}-${i}`)) i++;
    return `${candidate}-${i}`.slice(0, 60);
  };

  const handleCreate = async () => {
    const trimmed = newTitle.trim();
    if (!trimmed) {
      toast.error("Judul halaman wajib diisi");
      return;
    }
    if (!adminId) {
      toast.error("Sesi admin tidak ditemukan");
      return;
    }
    setCreating(true);
    try {
      const slug = await generateUniqueSlug(trimmed);
      const { data, error } = await supabase
        .from("html_pages")
        .insert({
          user_id: adminId,
          title: trimmed,
          slug,
          html_content: DEFAULT_HTML.replace("Halaman Baru", trimmed),
          is_published: false,
        })
        .select("id")
        .single();

      if (error) throw error;
      toast.success("HTML page berhasil dibuat");
      setCreateOpen(false);
      setNewTitle("");
      navigate(`/admin/html-pages/${data.id}/edit`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal membuat halaman";
      toast.error(msg);
    } finally {
      setCreating(false);
    }
  };

  const handleTogglePublish = async (row: AdminPageRow) => {
    setTogglingId(row.id);
    const next = !row.is_published;
    try {
      const { error } = await supabase
        .from("html_pages")
        .update({ is_published: next })
        .eq("id", row.id);
      if (error) throw error;
      setPages((prev) =>
        prev.map((p) => (p.id === row.id ? { ...p, is_published: next } : p))
      );
      toast.success(next ? "Halaman dipublish" : "Halaman dijadikan draft");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengubah status"
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleDuplicate = async (row: AdminPageRow) => {
    if (!adminId) return;
    setDuplicatingId(row.id);
    try {
      const newSlug = await generateUniqueSlug(`${row.slug}-copy`);
      const { error } = await supabase.from("html_pages").insert({
        user_id: adminId,
        title: `${row.title} (Copy)`,
        slug: newSlug,
        html_content: row.html_content,
        is_published: false,
      });
      if (error) throw error;
      toast.success("Halaman berhasil diduplikasi");
      await fetchPages();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menduplikasi halaman"
      );
    } finally {
      setDuplicatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await supabase
        .from("html_pages")
        .delete()
        .eq("id", deleteTarget.id);
      if (error) throw error;
      setPages((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success("Halaman dihapus");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menghapus");
    } finally {
      setDeleting(false);
    }
  };

  const copyPublicUrl = (slug: string) => {
    const url = `${window.location.origin}/${slug}`;
    navigator.clipboard.writeText(url);
    toast.success(`URL disalin: ${url}`);
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <FileCode2 className="h-7 w-7 text-primary" />
            HTML Pages
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Paste full HTML (single page) lalu publish. Kelola semua halaman
            HTML di domain ini.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Buat HTML Page
        </Button>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau slug..."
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

        <div className="flex items-center gap-2">
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Terbaru</SelectItem>
              <SelectItem value="oldest">Terlama</SelectItem>
              <SelectItem value="title">Judul A-Z</SelectItem>
              <SelectItem value="views">Views Terbanyak</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center border rounded-md p-0.5 bg-muted/40">
            <Button
              type="button"
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode("grid")}
              title="Tampilan Grid"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode("list")}
              title="Tampilan List"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Status Tabs */}
      <Tabs
        value={statusFilter}
        onValueChange={(v) => setStatusFilter(v as StatusFilter)}
      >
        <TabsList>
          <TabsTrigger value="all">Semua ({counts.all})</TabsTrigger>
          <TabsTrigger value="published">
            Published ({counts.published})
          </TabsTrigger>
          <TabsTrigger value="draft">Draft ({counts.draft})</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : paginated.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <FileCode className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">
              {pages.length === 0
                ? "Belum ada HTML Page. Klik 'Buat HTML Page' untuk memulai."
                : "Tidak ada halaman yang cocok dengan filter."}
            </p>
          </CardContent>
        </Card>
      ) : viewMode === "list" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">
                    Judul Halaman
                  </th>
                  <th className="text-left px-4 py-3 font-medium">URL Slug</th>
                  <th className="text-left px-4 py-3 font-medium">
                    Pemilik &amp; Update
                  </th>
                  <th className="text-left px-4 py-3 font-medium">Publish</th>
                  <th className="text-right px-4 py-3 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {paginated.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/admin/html-pages/${row.id}/edit`)
                        }
                        className="font-medium text-left hover:text-primary flex items-center gap-2"
                      >
                        <FileCode className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate max-w-[220px]">
                          {row.title}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      /{row.slug}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      <div className="font-medium text-foreground">
                        {row.user_id === adminId
                          ? "Admin (kamu)"
                          : row.owner_name}
                      </div>
                      <div>{formatDate(row.updated_at)}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={row.is_published}
                          disabled={togglingId === row.id}
                          onCheckedChange={() => handleTogglePublish(row)}
                        />
                        <Badge
                          variant={row.is_published ? "default" : "secondary"}
                        >
                          {row.is_published ? "Published" : "Draft"}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          disabled={duplicatingId === row.id}
                          onClick={() => handleDuplicate(row)}
                          title="Duplikasi"
                        >
                          {duplicatingId === row.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CopyPlus className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => copyPublicUrl(row.slug)}
                          title="Salin URL"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          disabled={!row.is_published}
                          onClick={() =>
                            window.open(`/${row.slug}`, "_blank", "noopener")
                          }
                          title="Buka halaman"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            navigate(`/admin/html-pages/${row.id}/edit`)
                          }
                          title="Edit HTML"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(row)}
                          title="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginated.map((row) => (
            <Card
              key={row.id}
              className="flex flex-col justify-between hover:border-primary/40 transition-colors"
            >
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">{row.title}</h3>
                    <p className="text-xs font-mono text-muted-foreground truncate">
                      /{row.slug}
                    </p>
                  </div>
                  <Badge variant={row.is_published ? "default" : "secondary"}>
                    {row.is_published ? "Published" : "Draft"}
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{formatDate(row.updated_at)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" />
                    {row.view_count}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <Switch
                    checked={row.is_published}
                    disabled={togglingId === row.id}
                    onCheckedChange={() => handleTogglePublish(row)}
                  />
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => copyPublicUrl(row.slug)}
                      title="Salin URL"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={!row.is_published}
                      onClick={() =>
                        window.open(`/${row.slug}`, "_blank", "noopener")
                      }
                      title="Buka"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() =>
                        navigate(`/admin/html-pages/${row.id}/edit`)
                      }
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => setDeleteTarget(row)}
                      title="Hapus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-muted-foreground">
            Halaman {currentPage} dari {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Create Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Buat HTML Page Baru
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label htmlFor="html-page-title">Judul Halaman *</Label>
            <Input
              id="html-page-title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Contoh: ini-halaman-baru"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreate();
              }}
              autoFocus
            />
            <p className="text-xs text-muted-foreground">
              Slug permalink URL akan dibuat otomatis dan dapat disesuaikan di
              editor.
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateOpen(false)}
              disabled={creating}
            >
              Batal
            </Button>
            <Button onClick={handleCreate} disabled={creating}>
              {creating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Buat &amp; Buka Editor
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
            <AlertDialogTitle>Hapus HTML Page?</AlertDialogTitle>
            <AlertDialogDescription>
              Halaman &ldquo;{deleteTarget?.title}&rdquo; (/{deleteTarget?.slug}
              ) akan dihapus permanen dan tidak bisa dikembalikan.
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
