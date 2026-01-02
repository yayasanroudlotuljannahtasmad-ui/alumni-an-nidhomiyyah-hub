import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Store, Filter } from "lucide-react";
import { PRODUCT_CATEGORIES, PRODUCT_TYPE_LABELS } from "@/lib/imageCompression";

interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  is_free: boolean;
  product_type: "karya" | "produk" | "jasa";
  category: string;
  download_url: string | null;
  view_count: number;
  owner_id: string;
  profiles: { full_name: string | null } | null;
  product_images: { image_url: string }[];
}

const ITEMS_PER_PAGE = 12;

const Marketplace = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [priceFilter, setPriceFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchProducts = async () => {
    setLoading(true);
    
    let query = supabase
      .from("alumni_products")
      .select(`
        id,
        title,
        description,
        price,
        is_free,
        product_type,
        category,
        download_url,
        view_count,
        owner_id,
        profiles!alumni_products_owner_id_fkey(full_name),
        product_images(image_url)
      `, { count: "exact" })
      .eq("status", "active");

    // Apply filters
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }
    if (typeFilter !== "all") {
      query = query.eq("product_type", typeFilter);
    }
    if (categoryFilter !== "all") {
      query = query.eq("category", categoryFilter);
    }
    if (priceFilter === "free") {
      query = query.eq("is_free", true);
    } else if (priceFilter === "paid") {
      query = query.eq("is_free", false);
    }

    // Pagination
    const from = (page - 1) * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (!error && data) {
      setProducts(data as unknown as Product[]);
      setTotalCount(count || 0);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, [search, typeFilter, categoryFilter, priceFilter, page]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, typeFilter, categoryFilter, priceFilter]);

  // Get categories based on selected type
  const availableCategories = typeFilter !== "all" 
    ? PRODUCT_CATEGORIES[typeFilter as keyof typeof PRODUCT_CATEGORIES] 
    : Object.values(PRODUCT_CATEGORIES).flat();

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Header */}
        <section className="bg-primary/5 py-8 md:py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-3 mb-4">
              <Store className="w-8 h-8 text-primary" />
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                Marketplace Alumni
              </h1>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              Temukan karya, produk, dan jasa dari sesama alumni. Dukung usaha saudara sepesantren!
            </p>
          </div>
        </section>

        {/* Filters */}
        <section className="border-b py-4 sticky top-0 bg-background z-40">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Cari produk..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Type Filter */}
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Tipe</SelectItem>
                  {Object.entries(PRODUCT_TYPE_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Category Filter */}
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Kategori</SelectItem>
                  {availableCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Price Filter */}
              <Select value={priceFilter} onValueChange={setPriceFilter}>
                <SelectTrigger className="w-full md:w-36">
                  <SelectValue placeholder="Harga" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Harga</SelectItem>
                  <SelectItem value="free">Gratis</SelectItem>
                  <SelectItem value="paid">Berbayar</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* Products Grid */}
        <section className="py-6 md:py-10">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="aspect-square w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-16">
                <Store className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">Belum ada produk</h3>
                <p className="text-muted-foreground">
                  {search || typeFilter !== "all" || categoryFilter !== "all"
                    ? "Coba ubah filter pencarian"
                    : "Produk akan muncul di sini"}
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground mb-4">
                  Menampilkan {products.length} dari {totalCount} produk
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      id={product.id}
                      title={product.title}
                      price={product.price}
                      is_free={product.is_free}
                      product_type={product.product_type}
                      category={product.category}
                      download_url={product.download_url || undefined}
                      image_url={product.product_images?.[0]?.image_url}
                      view_count={product.view_count}
                      owner_name={product.profiles?.full_name || "Alumni"}
                      owner_id={product.owner_id}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center gap-2 mt-8">
                    <Button
                      variant="outline"
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Sebelumnya
                    </Button>
                    <span className="flex items-center px-4 text-sm text-muted-foreground">
                      Halaman {page} dari {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                    >
                      Selanjutnya
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Marketplace;
