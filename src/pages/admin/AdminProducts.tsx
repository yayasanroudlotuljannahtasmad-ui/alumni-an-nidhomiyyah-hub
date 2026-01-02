import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Search, Eye, Ban, CheckCircle, ExternalLink } from "lucide-react";
import { formatPrice, PRODUCT_TYPE_LABELS } from "@/lib/imageCompression";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

interface Product {
  id: string;
  title: string;
  product_type: "karya" | "produk" | "jasa";
  category: string;
  price: number;
  is_free: boolean;
  status: string;
  view_count: number;
  created_at: string;
  profiles: { full_name: string | null } | null;
}

const AdminProducts = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const fetchProducts = async () => {
    setLoading(true);

    let query = supabase
      .from("alumni_products")
      .select(`
        id,
        title,
        product_type,
        category,
        price,
        is_free,
        status,
        view_count,
        created_at,
        profiles!alumni_products_owner_id_fkey(full_name)
      `)
      .order("created_at", { ascending: false });

    if (search) {
      query = query.ilike("title", `%${search}%`);
    }
    if (statusFilter !== "all") {
      query = query.eq("status", statusFilter);
    }
    if (typeFilter !== "all") {
      query = query.eq("product_type", typeFilter);
    }

    const { data, error } = await query;

    if (!error && data) {
      setProducts(data as Product[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, [search, statusFilter, typeFilter]);

  const toggleStatus = async (product: Product) => {
    const newStatus = product.status === "active" ? "inactive" : "active";

    try {
      const { error } = await supabase
        .from("alumni_products")
        .update({ status: newStatus })
        .eq("id", product.id);

      if (error) throw error;

      toast({
        title: newStatus === "active" ? "Produk diaktifkan" : "Produk dinonaktifkan",
      });

      fetchProducts();
    } catch (error: any) {
      toast({
        title: "Gagal mengubah status",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Kelola Produk Marketplace</h1>
        <p className="text-muted-foreground">
          Moderasi produk yang ditampilkan di marketplace alumni
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="active">Aktif</SelectItem>
            <SelectItem value="inactive">Nonaktif</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Tipe" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Tipe</SelectItem>
            {Object.entries(PRODUCT_TYPE_LABELS).map(([key, label]) => (
              <SelectItem key={key} value={key}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          Tidak ada produk ditemukan
        </div>
      ) : (
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead>Penjual</TableHead>
                <TableHead>Tipe</TableHead>
                <TableHead>Harga</TableHead>
                <TableHead className="text-center">Views</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium truncate max-w-[200px]">
                        {product.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {product.category}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {product.profiles?.full_name || "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {PRODUCT_TYPE_LABELS[product.product_type]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {formatPrice(product.is_free ? 0 : product.price)}
                  </TableCell>
                  <TableCell className="text-center text-sm">
                    <span className="flex items-center justify-center gap-1">
                      <Eye className="w-3 h-3" />
                      {product.view_count}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.status === "active" ? "default" : "secondary"}>
                      {product.status === "active" ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {format(new Date(product.created_at), "d MMM yyyy", { locale: localeId })}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        asChild
                      >
                        <a href={`/marketplace/${product.id}`} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className={product.status === "active" ? "text-destructive" : "text-primary"}
                          >
                            {product.status === "active" ? (
                              <Ban className="w-4 h-4" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              {product.status === "active" ? "Nonaktifkan Produk?" : "Aktifkan Produk?"}
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              {product.status === "active"
                                ? `Produk "${product.title}" tidak akan tampil di marketplace.`
                                : `Produk "${product.title}" akan kembali tampil di marketplace.`}
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Batal</AlertDialogCancel>
                            <AlertDialogAction onClick={() => toggleStatus(product)}>
                              {product.status === "active" ? "Nonaktifkan" : "Aktifkan"}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
