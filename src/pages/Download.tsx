import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Download as DownloadIcon,
  Eye,
  FileText,
  Lock,
  Search,
  X,
} from "lucide-react";
import {
  DOWNLOAD_CATEGORIES,
  getDownloadLinks,
  type DownloadItem,
} from "@/lib/downloads";

export default function Download() {
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [previewItem, setPreviewItem] = useState<DownloadItem | null>(null);

  useEffect(() => {
    document.title = "Download LPJ & Dokumen - KASAN Tuban";

    const load = async () => {
      setLoading(true);
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setIsLoggedIn(!!session);

      const { data, error } = await supabase
        .from("downloads")
        .select("*")
        .eq("is_published", true)
        .order("period_year", { ascending: false })
        .order("created_at", { ascending: false });

      if (!error && data) {
        setItems(data as DownloadItem[]);
      }
      setLoading(false);
    };

    load();
  }, []);

  const categories = ["Semua", ...DOWNLOAD_CATEGORIES];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "Semua" && item.category !== selectedCategory) {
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
  }, [items, search, selectedCategory]);

  const handleDownload = (item: DownloadItem) => {
    const links = getDownloadLinks(item.file_url);
    supabase
      .rpc("increment_download_count", { p_download_id: item.id })
      .then(() => {
        setItems((prev) =>
          prev.map((d) =>
            d.id === item.id
              ? { ...d, download_count: d.download_count + 1 }
              : d
          )
        );
      });
    window.open(links.downloadUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 py-8 sm:py-12">
        <div className="container mx-auto px-4 max-w-4xl space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
              Pusat Download
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-1">
              Unduh LPJ kegiatan, laporan, dan dokumen resmi KASAN.
            </p>
          </div>

          {/* Info banner for non-logged-in visitors */}
          {!loading && !isLoggedIn && (
            <div className="p-4 rounded-lg border border-primary/20 bg-emeraldLight/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-sm">
                <Lock className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-foreground/85">
                  Dokumen internal seperti <strong>LPJ Keuangan</strong> hanya
                  tampil untuk alumni yang sudah login.
                </p>
              </div>
              <Button asChild size="sm" className="w-full sm:w-auto flex-shrink-0">
                <Link to="/auth">Login Alumni</Link>
              </Button>
            </div>
          )}

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari LPJ, judul dokumen, atau tahun..."
              className="pl-9 pr-8 h-11"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Category Horizontal Pills (Mobile-First) */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors border ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-foreground/80 border-border hover:border-primary/40"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Document Cards */}
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-28 w-full rounded-lg" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center space-y-2">
                <FileText className="h-10 w-10 mx-auto text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Belum ada dokumen yang tersedia untuk kategori ini.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <Card
                  key={item.id}
                  className="border border-border hover:border-primary/30 transition-colors"
                >
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className="text-xs">
                          {item.category}
                        </Badge>
                        {item.period_year && (
                          <Badge variant="secondary" className="text-xs">
                            {item.period_year}
                          </Badge>
                        )}
                        {item.visibility === "alumni" && (
                          <Badge variant="secondary" className="text-xs gap-1">
                            <Lock className="h-3 w-3" />
                            Khusus Alumni
                          </Badge>
                        )}
                      </div>

                      <h2 className="text-base sm:text-lg font-bold text-foreground">
                        {item.title}
                      </h2>

                      {item.description && (
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      <div className="flex items-center gap-3 text-xs text-muted-foreground pt-0.5">
                        {item.file_size && <span>PDF {item.file_size}</span>}
                        <span>{item.download_count}x diunduh</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:flex items-center gap-2 flex-shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-[42px]"
                        onClick={() => setPreviewItem(item)}
                      >
                        <Eye className="h-4 w-4 mr-1.5" />
                        Lihat
                      </Button>
                      <Button
                        type="button"
                        className="min-h-[42px]"
                        onClick={() => handleDownload(item)}
                      >
                        <DownloadIcon className="h-4 w-4 mr-1.5" />
                        Unduh
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* Preview Modal */}
      <Dialog
        open={!!previewItem}
        onOpenChange={(open) => !open && setPreviewItem(null)}
      >
        <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-4">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="truncate pr-6">
              {previewItem?.title}
            </DialogTitle>
          </DialogHeader>
          {previewItem && (
            <div className="flex-1 flex flex-col gap-3 min-h-0">
              <iframe
                title={previewItem.title}
                src={getDownloadLinks(previewItem.file_url).previewUrl}
                className="w-full flex-1 rounded-md border bg-muted/20"
              />
              <div className="flex justify-end">
                <Button onClick={() => handleDownload(previewItem)}>
                  <DownloadIcon className="h-4 w-4 mr-2" />
                  Unduh File PDF
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
