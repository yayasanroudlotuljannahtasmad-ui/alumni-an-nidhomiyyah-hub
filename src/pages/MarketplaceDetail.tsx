import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import ShareButton from "@/components/ShareButton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  ArrowLeft, 
  Download, 
  ExternalLink, 
  Eye, 
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Store
} from "lucide-react";
import { formatPrice, PRODUCT_TYPE_LABELS } from "@/lib/imageCompression";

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
  view_count: number;
  owner_id: string;
  created_at: string;
  profiles: { 
    full_name: string | null;
    avatar_url: string | null;
    tahun_masuk: number | null;
    tahun_keluar: number | null;
  } | null;
  product_images: { id: string; image_url: string; display_order: number }[];
}

// Helper function to strip HTML
function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + "...";
}

const MarketplaceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [otherProducts, setOtherProducts] = useState<Product[]>([]);

  // Generate SEO meta data
  const seoData = useMemo(() => {
    if (!product) return null;
    
    const sortedImages = product.product_images?.sort((a, b) => a.display_order - b.display_order) || [];
    const siteUrl = "https://www.kasantuban.web.id";
    const siteName = "Keluarga Alumni Santri An-Nidhomiyyah";
    const productUrl = `${siteUrl}/marketplace/${product.id}`;
    const imageUrl = sortedImages[0]?.image_url || `${siteUrl}/hero-og.jpg`;
    const sellerName = product.profiles?.full_name || "Alumni";
    
    let description = product.description 
      ? truncate(stripHtml(product.description), 160)
      : `${product.is_free ? "GRATIS" : `Rp ${product.price?.toLocaleString("id-ID")}`} - ${product.category}`;
    
    return {
      title: `${product.title} - ${siteName}`,
      description,
      url: productUrl,
      image: imageUrl,
      siteName,
      seller: sellerName,
    };
  }, [product]);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;

      // Fetch product
      const { data, error } = await supabase
        .from("alumni_products")
        .select(`
          *,
          profiles!alumni_products_owner_id_fkey(
            full_name,
            avatar_url,
            tahun_masuk,
            tahun_keluar
          ),
          product_images(id, image_url, display_order)
        `)
        .eq("id", id)
        .single();

      if (!error && data) {
        setProduct(data as unknown as Product);

        // Increment view count
        await supabase
          .from("alumni_products")
          .update({ view_count: (data.view_count || 0) + 1 })
          .eq("id", id);

        // Fetch other products from same owner
        const { data: others } = await supabase
          .from("alumni_products")
          .select(`
            id,
            title,
            price,
            is_free,
            product_type,
            category,
            view_count,
            profiles!alumni_products_owner_id_fkey(full_name),
            product_images(image_url)
          `)
          .eq("owner_id", data.owner_id)
          .eq("status", "active")
          .neq("id", id)
          .limit(4);

        if (others) {
          setOtherProducts(others as unknown as Product[]);
        }
      }
      setLoading(false);
    };

    fetchProduct();
  }, [id]);

  const handleWhatsApp = () => {
    if (!product?.contact_whatsapp) return;
    
    let phone = product.contact_whatsapp.replace(/\D/g, "");
    if (phone.startsWith("0")) {
      phone = "62" + phone.slice(1);
    }
    
    const message = encodeURIComponent(
      `Halo, saya tertarik dengan ${product.title} yang ada di marketplace alumni.`
    );
    window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
  };

  const handleDownload = () => {
    if (product?.download_url) {
      window.open(product.download_url, "_blank");
    }
  };

  const sortedImages = product?.product_images?.sort((a, b) => a.display_order - b.display_order) || [];

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="aspect-square w-full" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Produk tidak ditemukan</h1>
          <Button asChild>
            <Link to="/marketplace">Kembali ke Marketplace</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const typeColors = {
    karya: "bg-blue-500/10 text-blue-600 border-blue-200",
    produk: "bg-green-500/10 text-green-600 border-green-200",
    jasa: "bg-purple-500/10 text-purple-600 border-purple-200",
  };

  return (
    <div className="min-h-screen flex flex-col">
      {seoData && (
        <Helmet>
          <title>{seoData.title}</title>
          <meta name="title" content={seoData.title} />
          <meta name="description" content={seoData.description} />
          <meta name="author" content={seoData.seller} />
          
          {/* Open Graph / Facebook */}
          <meta property="og:type" content="product" />
          <meta property="og:url" content={seoData.url} />
          <meta property="og:title" content={product?.title} />
          <meta property="og:description" content={seoData.description} />
          <meta property="og:image" content={seoData.image} />
          <meta property="og:site_name" content={seoData.siteName} />
          
          {/* Twitter */}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:url" content={seoData.url} />
          <meta name="twitter:title" content={product?.title} />
          <meta name="twitter:description" content={seoData.description} />
          <meta name="twitter:image" content={seoData.image} />
        </Helmet>
      )}
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6 md:py-8">
          {/* Back Button */}
          <Button variant="ghost" asChild className="mb-6">
            <Link to="/marketplace" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Link>
          </Button>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="aspect-square relative overflow-hidden rounded-lg bg-muted">
                {sortedImages.length > 0 ? (
                  <>
                    <img
                      src={sortedImages[currentImageIndex]?.image_url}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                    {sortedImages.length > 1 && (
                      <>
                        <Button
                          variant="secondary"
                          size="icon"
                          className="absolute left-2 top-1/2 -translate-y-1/2"
                          onClick={() => setCurrentImageIndex(i => 
                            i === 0 ? sortedImages.length - 1 : i - 1
                          )}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="icon"
                          className="absolute right-2 top-1/2 -translate-y-1/2"
                          onClick={() => setCurrentImageIndex(i => 
                            i === sortedImages.length - 1 ? 0 : i + 1
                          )}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <span className="text-6xl">📦</span>
                  </div>
                )}
              </div>

              {/* Thumbnail Gallery */}
              {sortedImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {sortedImages.map((img, idx) => (
                    <button
                      key={img.id}
                      onClick={() => setCurrentImageIndex(idx)}
                      className={`w-16 h-16 rounded-md overflow-hidden flex-shrink-0 border-2 transition-colors ${
                        idx === currentImageIndex ? "border-primary" : "border-transparent"
                      }`}
                    >
                      <img
                        src={img.image_url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className={typeColors[product.product_type]}>
                  {PRODUCT_TYPE_LABELS[product.product_type]}
                </Badge>
                <Badge variant="outline">{product.category}</Badge>
                {product.is_free && (
                  <Badge className="bg-primary text-primary-foreground">GRATIS</Badge>
                )}
                {product.download_url && (
                  <Badge variant="secondary" className="bg-orange-500/10 text-orange-600">
                    <Download className="w-3 h-3 mr-1" />
                    Digital
                  </Badge>
                )}
              </div>

              {/* Title & Price */}
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                  {product.title}
                </h1>
                <p className={`text-2xl font-bold ${product.is_free ? "text-primary" : "text-foreground"}`}>
                  {formatPrice(product.is_free ? 0 : product.price)}
                </p>
              </div>

              {/* View Count */}
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  {product.view_count} kali dilihat
                </span>
              </div>

              {/* Description */}
              {product.description && (
                <div>
                  <h3 className="font-semibold mb-2">Deskripsi</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                {product.contact_whatsapp && (
                  <Button onClick={handleWhatsApp} className="flex-1 gap-2">
                    <MessageCircle className="w-4 h-4" />
                    Hubungi via WhatsApp
                  </Button>
                )}
                {product.download_url && (
                  <Button 
                    variant={product.contact_whatsapp ? "outline" : "default"}
                    onClick={handleDownload} 
                    className="flex-1 gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {product.is_free ? "Download Gratis" : "Buka Link"}
                  </Button>
                )}
                <ShareButton
                  url={`/marketplace/${product.id}`}
                  title={product.title}
                  description={`Lihat ${product.title} dari ${product.profiles?.full_name || "Alumni"} di Marketplace Alumni!`}
                  variant="outline"
                />
              </div>

              {/* Seller Info */}
              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">Penjual</h3>
                <Link 
                  to={`/marketplace/seller/${product.owner_id}`}
                  className="flex items-center gap-4 group"
                >
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={product.profiles?.avatar_url || undefined} />
                    <AvatarFallback>
                      {product.profiles?.full_name?.charAt(0) || "A"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium group-hover:text-primary transition-colors">
                      {product.profiles?.full_name || "Alumni"}
                    </p>
                    {product.profiles?.tahun_masuk && (
                      <p className="text-sm text-muted-foreground">
                        Angkatan {product.profiles.tahun_masuk}
                        {product.profiles.tahun_keluar && ` - ${product.profiles.tahun_keluar}`}
                      </p>
                    )}
                  </div>
                </Link>
                <Button 
                  variant="outline" 
                  className="w-full mt-4 gap-2"
                  asChild
                >
                  <Link to={`/marketplace/seller/${product.owner_id}`}>
                    <Store className="w-4 h-4" />
                    Lihat Semua Produk
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Other Products from Same Seller */}
          {otherProducts.length > 0 && (
            <section className="mt-12 pt-8 border-t">
              <h2 className="text-xl font-bold mb-6">
                Produk Lain dari Penjual Ini
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {otherProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    id={p.id}
                    title={p.title}
                    price={p.price}
                    is_free={p.is_free}
                    product_type={p.product_type as "karya" | "produk" | "jasa"}
                    category={p.category}
                    image_url={(p.product_images as any)?.[0]?.image_url}
                    view_count={p.view_count}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default MarketplaceDetail;
