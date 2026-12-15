import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CodeMirror from "@uiw/react-codemirror";
import { html as htmlLang } from "@codemirror/lang-html";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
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
  ArrowLeft,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  Lock,
  Monitor,
  Save,
  Smartphone,
  Tablet,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { slugify, type HtmlPage } from "@/lib/htmlPages";
import { isReservedSlug } from "@/lib/reservedSlugs";

type Viewport = "mobile" | "tablet" | "desktop";

type PendingUpload = {
  fileName: string;
  sizeLabel: string;
  text: string;
};

const MAX_HTML_BYTES = 10 * 1024 * 1024;

const VIEWPORT_WIDTHS: Record<Viewport, string> = {
  mobile: "375px",
  tablet: "768px",
  desktop: "100%",
};

function formatFileSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function AdminHtmlPageEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [page, setPage] = useState<HtmlPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingUpload, setPendingUpload] = useState<PendingUpload | null>(null);
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [dirty, setDirty] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("html_pages")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error || !data) {
        toast.error("Halaman tidak ditemukan");
        navigate("/admin/html-pages");
        return;
      }
      const row = data as HtmlPage;
      setPage(row);
      setTitle(row.title);
      setSlug(row.slug);
      setContent(row.html_content);
      setIsPublished(row.is_published);
      setLoading(false);
    })();
  }, [id, navigate]);

  const publicUrl = useMemo(
    () => (page ? `${window.location.origin}/${slug}` : ""),
    [page, slug]
  );

  const sizeKb = useMemo(
    () => Math.round(new Blob([content]).size / 1024),
    [content]
  );

  const handleSave = async (opts?: {
    overrideContent?: string;
    overridePublished?: boolean;
  }) => {
    if (!page) return;
    const cleanSlug = slugify(slug);
    if (!/^[a-z0-9][a-z0-9-]{2,60}$/.test(cleanSlug)) {
      toast.error(
        "Slug tidak valid (minimal 3 karakter huruf kecil, angka, atau strip)"
      );
      return;
    }
    if (isReservedSlug(cleanSlug)) {
      toast.error(`Slug "${cleanSlug}" dipakai oleh rute sistem`);
      return;
    }

    const htmlToSave = opts?.overrideContent ?? content;
    const publishToSave = opts?.overridePublished ?? isPublished;

    setSaving(true);
    try {
      const { data, error } = await supabase
        .from("html_pages")
        .update({
          title: title.trim() || "Untitled Page",
          slug: cleanSlug,
          html_content: htmlToSave,
          is_published: publishToSave,
        })
        .eq("id", page.id)
        .select("*")
        .single();

      if (error) {
        if (error.code === "23505") {
          toast.error("Slug sudah digunakan halaman lain");
        } else {
          throw error;
        }
        return;
      }
      setPage(data as HtmlPage);
      setSlug(cleanSlug);
      setDirty(false);
      toast.success("Perubahan disimpan");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  };

  const processHtmlFile = async (file: File) => {
    const ext = file.name.toLowerCase();
    if (!ext.endsWith(".html") && !ext.endsWith(".htm")) {
      toast.error("Hanya file .html atau .htm yang didukung");
      return;
    }
    if (file.size > MAX_HTML_BYTES) {
      toast.error("Ukuran file melebihi batas 10 MB");
      return;
    }
    const text = await file.text();
    if (content.trim().length > 0 && dirty) {
      setPendingUpload({
        fileName: file.name,
        sizeLabel: formatFileSize(file.size),
        text,
      });
      return;
    }
    setContent(text);
    setDirty(true);
    await handleSave({ overrideContent: text });
  };

  const handleTogglePublish = async (next: boolean) => {
    setIsPublished(next);
    await handleSave({ overridePublished: next });
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/admin/html-pages")}
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Kembali ke Daftar Admin
          </Button>
          <h1 className="text-lg sm:text-xl font-bold truncate max-w-[280px] sm:max-w-md">
            Edit HTML: {title || page?.title}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline">{sizeKb} KB</Badge>
          <Badge variant={isPublished ? "default" : "secondary"}>
            {isPublished ? (
              <span className="inline-flex items-center gap-1">
                <Globe className="h-3 w-3" /> Published
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3 w-3" /> Draft
              </span>
            )}
          </Badge>
        </div>
      </div>

      {/* Metadata Card */}
      <Card>
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-title">Judul</Label>
              <Input
                id="edit-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setDirty(true);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-slug">URL Slug</Label>
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-muted-foreground font-mono">
                  /
                </span>
                <Input
                  id="edit-slug"
                  value={slug}
                  onChange={(e) => {
                    setSlug(e.target.value.toLowerCase());
                    setDirty(true);
                  }}
                  className="font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  checked={isPublished}
                  onCheckedChange={handleTogglePublish}
                  disabled={saving}
                />
                <span className="text-sm font-medium">Publish</span>
              </div>

              {isPublished && (
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(publicUrl);
                      toast.success("URL disalin");
                    }}
                  >
                    <Copy className="h-3.5 w-3.5 mr-1.5" />
                    Salin Link
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      window.open(publicUrl, "_blank", "noopener")
                    }
                  >
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                    Buka
                  </Button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".html,.htm"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) processHtmlFile(file);
                  e.target.value = "";
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4 mr-1.5" />
                Unggah HTML
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => handleSave()}
                disabled={saving || !dirty}
              >
                <Save className="h-4 w-4 mr-1.5" />
                {saving ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Seret file .html ke editor atau klik &ldquo;Unggah HTML&rdquo; untuk
        mengimpor file HTML langsung.
      </p>

      {/* Code / Split / Preview */}
      <Tabs defaultValue="split" className="w-full">
        <TabsList>
          <TabsTrigger value="code" className="gap-1.5">
            <Code2 className="h-4 w-4" />
            Code
          </TabsTrigger>
          <TabsTrigger value="split">Split</TabsTrigger>
          <TabsTrigger value="preview" className="gap-1.5">
            <Eye className="h-4 w-4" />
            Preview
          </TabsTrigger>
        </TabsList>

        <TabsContent value="code" className="mt-3">
          <div className="border rounded-lg overflow-hidden">
            <CodeMirror
              value={content}
              height="620px"
              theme="dark"
              extensions={[htmlLang()]}
              onChange={(val) => {
                setContent(val);
                setDirty(true);
              }}
            />
          </div>
        </TabsContent>

        <TabsContent value="split" className="mt-3">
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="border rounded-lg overflow-hidden">
              <CodeMirror
                value={content}
                height="620px"
                theme="dark"
                extensions={[htmlLang()]}
                onChange={(val) => {
                  setContent(val);
                  setDirty(true);
                }}
              />
            </div>

            <div className="border rounded-lg overflow-hidden bg-muted/30 flex flex-col">
              <div className="flex items-center justify-between px-3 py-2 border-b bg-background">
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant={viewport === "mobile" ? "secondary" : "ghost"}
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setViewport("mobile")}
                    title="Mobile (375px)"
                  >
                    <Smartphone className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant={viewport === "tablet" ? "secondary" : "ghost"}
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setViewport("tablet")}
                    title="Tablet (768px)"
                  >
                    <Tablet className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant={viewport === "desktop" ? "secondary" : "ghost"}
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setViewport("desktop")}
                    title="Desktop (100%)"
                  >
                    <Monitor className="h-4 w-4" />
                  </Button>
                </div>
                <span className="text-xs text-muted-foreground">
                  {VIEWPORT_WIDTHS[viewport]}
                </span>
              </div>
              <div className="flex-1 flex justify-center overflow-auto bg-white">
                <iframe
                  title="Preview"
                  srcDoc={content}
                  sandbox="allow-scripts allow-forms allow-popups"
                  style={{ width: VIEWPORT_WIDTHS[viewport], height: "575px" }}
                  className="border-0 bg-white transition-all"
                />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="mt-3">
          <div className="border rounded-lg overflow-hidden bg-white">
            <iframe
              title="Full Preview"
              srcDoc={content}
              sandbox="allow-scripts allow-forms allow-popups"
              className="w-full h-[640px] border-0 bg-white"
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* Confirm Overwrite on Upload */}
      <AlertDialog
        open={!!pendingUpload}
        onOpenChange={(open) => !open && setPendingUpload(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Timpa isi editor dengan file?</AlertDialogTitle>
            <AlertDialogDescription>
              File <strong>{pendingUpload?.fileName}</strong> (
              {pendingUpload?.sizeLabel}) akan menggantikan kode HTML yang belum
              disimpan di editor.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!pendingUpload) return;
                const text = pendingUpload.text;
                setPendingUpload(null);
                setContent(text);
                setDirty(true);
                await handleSave({ overrideContent: text });
              }}
            >
              Timpa &amp; Simpan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
