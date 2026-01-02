import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import ProductCard from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Store } from "lucide-react";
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

const AlumniCatalog = () => {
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
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 p-4 bg-muted/50 rounded-lg">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari produk alumni..."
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

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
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
              : "Produk alumni akan muncul di sini"}
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Menampilkan {products.length} dari {totalCount} produk
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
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
            <div className="flex justify-center gap-2 mt-6">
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
  );
};

export default AlumniCatalog;
