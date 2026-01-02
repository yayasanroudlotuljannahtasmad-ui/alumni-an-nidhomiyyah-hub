import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import AlumniCatalog from "@/components/AlumniCatalog";
import ProductCard from "@/components/ProductCard";
import ShareButton from "@/components/ShareButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, Pencil, Trash2, Eye, Package, X, Upload, Loader2, Store, Search, ExternalLink, ShoppingBag } from "lucide-react";
import { compressImage, formatPrice, PRODUCT_CATEGORIES, PRODUCT_TYPE_LABELS } from "@/lib/imageCompression";

interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  is_free: boolean;
  product_type: "karya" | "produk" | "jasa";
  category: string;
  download_url: string | null;
  contact_whatsapp: string | null;
  status: string;
  view_count: number;
  created_at: string;
  product_images: { id: string; image_url: string; display_order: number }[];
}

interface ProductFormData {
  title: string;
  description: string;
  product_type: "karya" | "produk" | "jasa";
  category: string;
  price: string;
  is_free: boolean;
  download_url: string;
  contact_whatsapp: string;
  status: "active" | "inactive";
}

const initialFormData: ProductFormData = {
  title: "",
  description: "",
  product_type: "produk",
  category: "",
  price: "0",
  is_free: false,
  download_url: "",
  contact_whatsapp: "",
  status: "active",
};

interface UserProfile {
  full_name: string | null;
  avatar_url: string | null;
  tahun_masuk: number | null;
  tahun_keluar: number | null;
}

const MyProducts = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Filter & pagination state for my products
  const [mySearch, setMySearch] = useState("");
  const [myTypeFilter, setMyTypeFilter] = useState<string>("all");
  const [myStatusFilter, setMyStatusFilter] = useState<string>("all");
  const [myPage, setMyPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Form state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);
  const [submitting, setSubmitting] = useState(false);

  // Image upload state
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<{ id: string; image_url: string }[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      setUserId(session.user.id);

      // Check if verified and get profile data
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_verified, phone, full_name, avatar_url, tahun_masuk, tahun_keluar")
        .eq("id", session.user.id)
        .single();

      setIsVerified(profile?.is_verified || false);
      setUserProfile({
        full_name: profile?.full_name || null,
        avatar_url: profile?.avatar_url || null,
        tahun_masuk: profile?.tahun_masuk || null,
        tahun_keluar: profile?.tahun_keluar || null,
      });
      
      // Pre-fill WhatsApp from profile
      if (profile?.phone) {
        setFormData(prev => ({ ...prev, contact_whatsapp: profile.phone }));
      }

      fetchProducts(session.user.id);
    };

    checkAuth();
  }, [navigate]);

  const fetchProducts = async (uid: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("alumni_products")
      .select(`
        *,
        product_images(id, image_url, display_order)
      `)
      .eq("owner_id", uid)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setProducts(data as Product[]);
    }
    setLoading(false);
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const totalImages = selectedImages.length + existingImages.length - imagesToDelete.length;
    
    if (totalImages + files.length > 5) {
      toast({
        title: "Maksimal 5 gambar",
        description: "Hapus beberapa gambar terlebih dahulu",
        variant: "destructive",
      });
      return;
    }

    setSelectedImages(prev => [...prev, ...files]);
  };

  const removeSelectedImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const markExistingImageForDelete = (imageId: string) => {
    setImagesToDelete(prev => [...prev, imageId]);
  };

  const uploadImages = async (productId: string): Promise<string[]> => {
    const urls: string[] = [];
    
    for (const file of selectedImages) {
      try {
        const compressed = await compressImage(file);
        const fileName = `${userId}/${productId}/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
        
        const { error: uploadError } = await supabase.storage
          .from("products")
          .upload(fileName, compressed, { contentType: "image/jpeg" });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("products")
          .getPublicUrl(fileName);

        urls.push(publicUrl);
      } catch (error) {
        console.error("Error uploading image:", error);
      }
    }

    return urls;
  };

  const handleSubmit = async () => {
    if (!userId) return;

    if (!formData.title || !formData.category) {
      toast({
        title: "Data tidak lengkap",
        description: "Judul dan kategori harus diisi",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);

    try {
      const productData = {
        owner_id: userId,
        title: formData.title,
        description: formData.description || null,
        product_type: formData.product_type,
        category: formData.category,
        price: formData.is_free ? 0 : parseFloat(formData.price) || 0,
        is_free: formData.is_free,
        download_url: formData.download_url || null,
        contact_whatsapp: formData.contact_whatsapp || null,
        status: formData.status,
      };

      let productId = editingProduct?.id;

      if (editingProduct) {
        // Update existing product
        const { error } = await supabase
          .from("alumni_products")
          .update(productData)
          .eq("id", editingProduct.id);

        if (error) throw error;
      } else {
        // Create new product
        const { data, error } = await supabase
          .from("alumni_products")
          .insert(productData)
          .select()
          .single();

        if (error) throw error;
        productId = data.id;
      }

      // Handle image deletions
      if (imagesToDelete.length > 0) {
        await supabase
          .from("product_images")
          .delete()
          .in("id", imagesToDelete);
      }

      // Upload new images
      if (selectedImages.length > 0 && productId) {
        setUploadingImages(true);
        const imageUrls = await uploadImages(productId);
        
        const imageRecords = imageUrls.map((url, idx) => ({
          product_id: productId,
          image_url: url,
          display_order: existingImages.length - imagesToDelete.length + idx,
        }));

        if (imageRecords.length > 0) {
          await supabase.from("product_images").insert(imageRecords);
        }
        setUploadingImages(false);
      }

      toast({
        title: editingProduct ? "Produk diperbarui" : "Produk ditambahkan",
        description: "Produk Anda sudah tayang di marketplace",
      });

      setDialogOpen(false);
      resetForm();
      fetchProducts(userId);
    } catch (error: any) {
      toast({
        title: "Gagal menyimpan",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (productId: string) => {
    try {
      const { error } = await supabase
        .from("alumni_products")
        .delete()
        .eq("id", productId);

      if (error) throw error;

      toast({ title: "Produk dihapus" });
      if (userId) fetchProducts(userId);
    } catch (error: any) {
      toast({
        title: "Gagal menghapus",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const toggleStatus = async (product: Product) => {
    const newStatus = product.status === "active" ? "inactive" : "active";
    
    try {
      const { error } = await supabase
        .from("alumni_products")
        .update({ status: newStatus })
        .eq("id", product.id);

      if (error) throw error;

      setProducts(prev => prev.map(p => 
        p.id === product.id ? { ...p, status: newStatus } : p
      ));

      toast({
        title: newStatus === "active" ? "Produk diaktifkan" : "Produk dinonaktifkan",
      });
    } catch (error: any) {
      toast({
        title: "Gagal mengubah status",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      description: product.description || "",
      product_type: product.product_type,
      category: product.category,
      price: product.price.toString(),
      is_free: product.is_free,
      download_url: product.download_url || "",
      contact_whatsapp: product.contact_whatsapp || "",
      status: product.status as "active" | "inactive",
    });
    setExistingImages(product.product_images || []);
    setSelectedImages([]);
    setImagesToDelete([]);
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingProduct(null);
    setSelectedImages([]);
    setExistingImages([]);
    setImagesToDelete([]);
  };

  const openNewDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  // Filter products based on search, type, and status
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.title.toLowerCase().includes(mySearch.toLowerCase()) ||
      (product.description?.toLowerCase().includes(mySearch.toLowerCase()) ?? false);
    const matchesType = myTypeFilter === "all" || product.product_type === myTypeFilter;
    const matchesStatus = myStatusFilter === "all" || product.status === myStatusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Paginate
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (myPage - 1) * ITEMS_PER_PAGE,
    myPage * ITEMS_PER_PAGE
  );

  // Reset page when filters change
  useEffect(() => {
    setMyPage(1);
  }, [mySearch, myTypeFilter, myStatusFilter]);

  const availableCategories = PRODUCT_CATEGORIES[formData.product_type] || [];

  // Calculate store statistics
  const activeProducts = products.filter(p => p.status === "active");
  const inactiveProducts = products.filter(p => p.status !== "active");
  const totalViews = products.reduce((sum, p) => sum + (p.view_count || 0), 0);

  const storefrontUrl = userId ? `/marketplace/seller/${userId}` : "";

  if (!isVerified && !loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-16 text-center">
          <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-4">Akun Belum Terverifikasi</h1>
          <p className="text-muted-foreground mb-6">
            Hanya alumni terverifikasi yang dapat menambahkan produk ke marketplace.
            Silakan hubungi admin untuk verifikasi akun Anda.
          </p>
          <Button onClick={() => navigate("/dashboard")}>
            Kembali ke Dashboard
          </Button>
        </main>
        <Footer />
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Store className="w-7 h-7 text-primary" />
            <h1 className="text-2xl font-bold">Marketplace Alumni</h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Kelola produk Anda atau lihat produk alumni lainnya
          </p>
        </div>

        <Tabs defaultValue="my-products" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="my-products" className="gap-2">
              <Package className="w-4 h-4" />
              <span className="hidden sm:inline">Produk Saya</span>
              <span className="sm:hidden">Produk</span>
            </TabsTrigger>
            <TabsTrigger value="my-store" className="gap-2">
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Toko Saya</span>
              <span className="sm:hidden">Toko</span>
            </TabsTrigger>
            <TabsTrigger value="catalog" className="gap-2">
              <Store className="w-4 h-4" />
              Katalog Alumni
            </TabsTrigger>
          </TabsList>

          <TabsContent value="my-products">
            {/* Filters for My Products */}
            <div className="flex flex-col md:flex-row gap-3 mb-4 p-4 bg-muted/50 rounded-lg">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Cari produk saya..."
                  value={mySearch}
                  onChange={(e) => setMySearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={myTypeFilter} onValueChange={setMyTypeFilter}>
                <SelectTrigger className="w-full md:w-36">
                  <SelectValue placeholder="Tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Tipe</SelectItem>
                  {Object.entries(PRODUCT_TYPE_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={myStatusFilter} onValueChange={setMyStatusFilter}>
                <SelectTrigger className="w-full md:w-36">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="active">Aktif</SelectItem>
                  <SelectItem value="inactive">Nonaktif</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                {filteredProducts.length} produk ditemukan
              </p>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openNewDialog} className="gap-2">
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">Tambah Produk</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>
                      {editingProduct ? "Edit Produk" : "Tambah Produk Baru"}
                    </DialogTitle>
                  </DialogHeader>

                  <div className="space-y-4 py-4">
                    {/* Title */}
                    <div className="space-y-2">
                      <Label htmlFor="title">Judul *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Nama produk/karya/jasa"
                      />
                    </div>

                    {/* Type & Category */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Tipe *</Label>
                        <Select
                          value={formData.product_type}
                          onValueChange={(v) => setFormData(prev => ({ 
                            ...prev, 
                            product_type: v as any,
                            category: "" 
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(PRODUCT_TYPE_LABELS).map(([key, label]) => (
                              <SelectItem key={key} value={key}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Kategori *</Label>
                        <Select
                          value={formData.category}
                          onValueChange={(v) => setFormData(prev => ({ ...prev, category: v }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kategori" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableCategories.map((cat) => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                      <Label htmlFor="description">Deskripsi</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Jelaskan detail produk/karya/jasa Anda"
                        rows={4}
                      />
                    </div>

                    {/* Price */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label>Gratis</Label>
                        <Switch
                          checked={formData.is_free}
                          onCheckedChange={(checked) => setFormData(prev => ({ 
                            ...prev, 
                            is_free: checked,
                            price: checked ? "0" : prev.price
                          }))}
                        />
                      </div>
                      {!formData.is_free && (
                        <div className="space-y-2">
                          <Label htmlFor="price">Harga (Rp)</Label>
                          <Input
                            id="price"
                            type="number"
                            value={formData.price}
                            onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                            placeholder="0"
                          />
                        </div>
                      )}
                    </div>

                    {/* Download URL */}
                    <div className="space-y-2">
                      <Label htmlFor="download_url">Link Download (opsional)</Label>
                      <Input
                        id="download_url"
                        value={formData.download_url}
                        onChange={(e) => setFormData(prev => ({ ...prev, download_url: e.target.value }))}
                        placeholder="https://drive.google.com/..."
                      />
                      <p className="text-xs text-muted-foreground">
                        Link Google Drive, Dropbox, atau lainnya untuk file digital
                      </p>
                    </div>

                    {/* WhatsApp */}
                    <div className="space-y-2">
                      <Label htmlFor="whatsapp">WhatsApp (opsional)</Label>
                      <Input
                        id="whatsapp"
                        value={formData.contact_whatsapp}
                        onChange={(e) => setFormData(prev => ({ ...prev, contact_whatsapp: e.target.value }))}
                        placeholder="08xxxxxxxxxx"
                      />
                    </div>

                    {/* Images */}
                    <div className="space-y-2">
                      <Label>Gambar (maks. 5)</Label>
                      <div className="flex flex-wrap gap-2">
                        {/* Existing images */}
                        {existingImages
                          .filter(img => !imagesToDelete.includes(img.id))
                          .map((img) => (
                            <div key={img.id} className="relative w-20 h-20">
                              <img
                                src={img.image_url}
                                alt=""
                                className="w-full h-full object-cover rounded-md"
                              />
                              <button
                                type="button"
                                onClick={() => markExistingImageForDelete(img.id)}
                                className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}

                        {/* New selected images */}
                        {selectedImages.map((file, idx) => (
                          <div key={idx} className="relative w-20 h-20">
                            <img
                              src={URL.createObjectURL(file)}
                              alt=""
                              className="w-full h-full object-cover rounded-md"
                            />
                            <button
                              type="button"
                              onClick={() => removeSelectedImage(idx)}
                              className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}

                        {/* Add button */}
                        {(existingImages.length - imagesToDelete.length + selectedImages.length) < 5 && (
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-20 h-20 border-2 border-dashed border-muted-foreground/30 rounded-md flex items-center justify-center hover:border-primary transition-colors"
                          >
                            <Upload className="w-6 h-6 text-muted-foreground" />
                          </button>
                        )}
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageSelect}
                        className="hidden"
                      />
                      <p className="text-xs text-muted-foreground">
                        Gambar akan dikompres otomatis (maks 500KB per gambar)
                      </p>
                    </div>

                    {/* Status */}
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Status Aktif</Label>
                        <p className="text-xs text-muted-foreground">
                          Produk aktif akan tampil di marketplace
                        </p>
                      </div>
                      <Switch
                        checked={formData.status === "active"}
                        onCheckedChange={(checked) => setFormData(prev => ({ 
                          ...prev, 
                          status: checked ? "active" : "inactive"
                        }))}
                      />
                    </div>
                  </div>

                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Batal</Button>
                    </DialogClose>
                    <Button onClick={handleSubmit} disabled={submitting || uploadingImages}>
                      {(submitting || uploadingImages) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      {uploadingImages ? "Mengupload gambar..." : submitting ? "Menyimpan..." : "Simpan"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {loading ? (
              <div className="grid gap-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {products.length === 0 ? "Belum ada produk" : "Tidak ada hasil"}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {products.length === 0 
                      ? "Mulai tambahkan karya, produk, atau jasa Anda"
                      : "Coba ubah filter pencarian"}
                  </p>
                  {products.length === 0 && (
                    <Button onClick={openNewDialog} className="gap-2">
                      <Plus className="w-4 h-4" />
                      Tambah Produk Pertama
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="space-y-4">
                  {paginatedProducts.map((product) => (
                  <Card key={product.id}>
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        {/* Thumbnail */}
                        <div className="w-20 h-20 rounded-md overflow-hidden bg-muted flex-shrink-0">
                          {product.product_images?.[0]?.image_url ? (
                            <img
                              src={product.product_images[0].image_url}
                              alt={product.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-2xl">
                              📦
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-semibold truncate">{product.title}</h3>
                              <p className="text-sm text-muted-foreground">
                                {PRODUCT_TYPE_LABELS[product.product_type]} • {product.category}
                              </p>
                            </div>
                            <Badge variant={product.status === "active" ? "default" : "secondary"}>
                              {product.status === "active" ? "Aktif" : "Nonaktif"}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className="font-medium">
                              {formatPrice(product.is_free ? 0 : product.price)}
                            </span>
                            <span className="text-muted-foreground flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {product.view_count}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 mt-4 pt-4 border-t">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleStatus(product)}
                        >
                          {product.status === "active" ? "Nonaktifkan" : "Aktifkan"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(product)}
                          className="gap-1"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-1 text-destructive">
                              <Trash2 className="w-3 h-3" />
                              Hapus
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Hapus Produk?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Produk "{product.title}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(product.id)}>
                                Hapus
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardContent>
                  </Card>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center gap-2 mt-6">
                    <Button
                      variant="outline"
                      onClick={() => setMyPage(p => Math.max(1, p - 1))}
                      disabled={myPage === 1}
                    >
                      Sebelumnya
                    </Button>
                    <span className="flex items-center px-4 text-sm text-muted-foreground">
                      Halaman {myPage} dari {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      onClick={() => setMyPage(p => Math.min(totalPages, p + 1))}
                      disabled={myPage === totalPages}
                    >
                      Selanjutnya
                    </Button>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="my-store">
            {/* My Store Preview */}
            <div className="space-y-6">
              {/* Store Header */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <Avatar className="w-20 h-20">
                      <AvatarImage src={userProfile?.avatar_url || undefined} />
                      <AvatarFallback className="text-2xl">
                        {userProfile?.full_name?.charAt(0) || "A"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-center sm:text-left">
                      <h2 className="text-xl font-bold">{userProfile?.full_name || "Alumni"}</h2>
                      {(userProfile?.tahun_masuk || userProfile?.tahun_keluar) && (
                        <p className="text-muted-foreground">
                          Angkatan {userProfile?.tahun_masuk || "?"} - {userProfile?.tahun_keluar || "?"}
                        </p>
                      )}
                      <p className="text-sm text-muted-foreground mt-1">
                        {activeProducts.length} produk aktif
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <ShareButton
                        url={storefrontUrl}
                        title={`Toko ${userProfile?.full_name || "Alumni"}`}
                        description={`Lihat toko ${userProfile?.full_name || "Alumni"} di Marketplace Alumni!`}
                        variant="outline"
                      />
                      <Button variant="outline" asChild>
                        <Link to={storefrontUrl} target="_blank">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Lihat Publik
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Store Statistics */}
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-primary">{activeProducts.length}</div>
                    <div className="text-sm text-muted-foreground">Produk Aktif</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-muted-foreground">{inactiveProducts.length}</div>
                    <div className="text-sm text-muted-foreground">Nonaktif</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-primary">{totalViews}</div>
                    <div className="text-sm text-muted-foreground">Total Views</div>
                  </CardContent>
                </Card>
              </div>

              {/* Active Products Preview */}
              <div>
                <h3 className="font-semibold mb-4">Produk Aktif ({activeProducts.length})</h3>
                {activeProducts.length === 0 ? (
                  <Card className="text-center py-12">
                    <CardContent>
                      <Package className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground mb-4">Belum ada produk aktif</p>
                      <Button onClick={openNewDialog} className="gap-2">
                        <Plus className="w-4 h-4" />
                        Tambah Produk
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {activeProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        id={product.id}
                        title={product.title}
                        price={product.price}
                        is_free={product.is_free}
                        product_type={product.product_type}
                        category={product.category}
                        image_url={product.product_images?.[0]?.image_url}
                        download_url={product.download_url || undefined}
                        view_count={product.view_count}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="catalog">
            <AlumniCatalog />
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
};

export default MyProducts;
