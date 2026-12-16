import { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import ShareButton from "@/components/ShareButton";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Store, Package, ArrowUpDown } from "lucide-react";

interface SellerProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  tahun_masuk: number | null;
  tahun_keluar: number | null;
}

interface Product {
  id: string;
  title: string;
  price: number;
  is_free: boolean;
  product_type: "karya" | "produk" | "jasa";
  category: string;
  view_count: number;
  download_url: string | null;
  created_at: string;
  product_images: { image_url: string; display_order: number }[];
}

type SortOption = "newest" | "oldest" | "price_low" | "price_high" | "views";

const SellerStorefront = () => {
  const { id } = useParams<{ id: string }>();
  const [seller, setSeller] = useState<SellerProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  useEffect(() => {
    const fetchSellerData = async () => {
      if (!id) return;

      setLoading(true);

      // Fetch seller profile and products in parallel
      const [profileResult, productsResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, avatar_url, tahun_masuk, tahun_keluar")
          .eq("id", id)
          .single(),
        supabase
          .from("alumni_products")
          .select(`
            id, title, price, is_free, product_type, category, 
            view_count, download_url, created_at,
            product_images(image_url, display_order)
          `)
          .eq("owner_id", id)
          .eq("status", "active"),
      ]);

      if (profileResult.data) {
        setSeller(profileResult.data);
      }

      if (productsResult.data) {
        setProducts(productsResult.data as Product[]);
      }

      setLoading(false);
    };

    fetchSellerData();
  }, [id]);

  const getInitials = (name: string | null) => {
    if (!name) return "A";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Sort products
  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case "oldest":
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case "price_low":
        return (a.is_free ? 0 : a.price) - (b.is_free ? 0 : b.price);
      case "price_high":
        return (b.is_free ? 0 : b.price) - (a.is_free ? 0 : a.price);
      case "views":
        return b.view_count - a.view_count;
      default:
        return 0;
    }
  });

  const getAngkatan = () => {
    if (seller?.tahun_masuk && seller?.tahun_keluar) {
      return `Angkatan ${seller.tahun_masuk} - ${seller.tahun_keluar}`;
    }
    if (seller?.tahun_masuk) {
      return `Angkatan ${seller.tahun_masuk}`;
    }
    return null;
  };

  // Generate SEO meta data
  const seoData = useMemo(() => {
    if (!seller) return null;
    
    const siteUrl = "https://www.kasantuban.web.id";
    const siteName = "Keluarga Alumni Santri An-Nidhomiyyah";
    const sellerUrl = `${siteUrl}/marketplace/seller/${seller.id}`;
    const imageUrl = seller.avatar_url || `${siteUrl}/hero-og.jpg`;
    const sellerName = seller.full_name || "Alumni";
    
    let description = `Toko ${sellerName} di Marketplace Alumni KASAN`;
    if (seller.tahun_masuk) {
      description += ` - Angkatan ${seller.tahun_masuk}`;
      if (seller.tahun_keluar) {
        description += `-${seller.tahun_keluar}`;
      }
    }
    description += `. ${products.length} produk tersedia.`;
    
    return {
      title: `Toko ${sellerName} - ${siteName}`,
      description,
      url: sellerUrl,
      image: imageUrl,
      siteName,
      sellerName,
    };
  }, [seller, products.length]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-4 mb-8">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="aspect-square rounded-lg" />
            ))}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-16 text-center">
          <Store className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Penjual Tidak Ditemukan</h1>
          <p className="text-muted-foreground mb-6">
            Penjual yang Anda cari tidak ditemukan atau tidak tersedia.
          </p>
          <Link to="/marketplace">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Marketplace
            </Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {seoData && (
        <Helmet>
          <title>{seoData.title}</title>
          <meta name="title" content={seoData.title} />
          <meta name="description" content={seoData.description} />
          
          {/* Open Graph / Facebook */}
          <meta property="og:type" content="profile" />
          <meta property="og:url" content={seoData.url} />
          <meta property="og:title" content={seoData.title} />
          <meta property="og:description" content={seoData.description} />
          <meta property="og:image" content={seoData.image} />
          <meta property="og:site_name" content={seoData.siteName} />
          
          {/* Twitter */}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:url" content={seoData.url} />
          <meta name="twitter:title" content={seoData.title} />
          <meta name="twitter:description" content={seoData.description} />
          <meta name="twitter:image" content={seoData.image} />
        </Helmet>
      )}
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link to="/marketplace" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali ke Marketplace
        </Link>

        {/* Seller Header */}
        <div className="bg-card rounded-xl p-6 mb-8 border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20 border-2 border-primary/20">
                <AvatarImage src={seller.avatar_url || undefined} alt={seller.full_name || "Seller"} />
                <AvatarFallback className="text-xl bg-primary/10 text-primary">
                  {getInitials(seller.full_name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  {seller.full_name || "Alumni"}
                </h1>
                {getAngkatan() && (
                  <p className="text-muted-foreground">{getAngkatan()}</p>
                )}
                <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                  <Package className="w-4 h-4" />
                  <span>{products.length} Produk</span>
                </div>
              </div>
            </div>
            <ShareButton
              url={`/marketplace/seller/${seller.id}`}
              title={`Toko ${seller.full_name || "Alumni"}`}
              description={`Lihat toko ${seller.full_name || "Alumni"} di Marketplace Alumni!`}
            />
          </div>
        </div>

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Belum Ada Produk</h2>
            <p className="text-muted-foreground">
              Penjual ini belum memiliki produk yang aktif.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Produk dari {seller.full_name || "Penjual"}</h2>
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
                <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Terbaru</SelectItem>
                    <SelectItem value="oldest">Terlama</SelectItem>
                    <SelectItem value="price_low">Harga Terendah</SelectItem>
                    <SelectItem value="price_high">Harga Tertinggi</SelectItem>
                    <SelectItem value="views">Paling Dilihat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {sortedProducts.map((product) => {
                const mainImage = product.product_images
                  ?.sort((a, b) => a.display_order - b.display_order)[0]?.image_url;

                return (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    title={product.title}
                    price={product.price}
                    is_free={product.is_free}
                    product_type={product.product_type}
                    category={product.category}
                    image_url={mainImage}
                    download_url={product.download_url || undefined}
                    view_count={product.view_count}
                  />
                );
              })}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default SellerStorefront;
