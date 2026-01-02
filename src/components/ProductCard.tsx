import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, Eye } from "lucide-react";
import { formatPrice, PRODUCT_TYPE_LABELS } from "@/lib/imageCompression";

interface ProductCardProps {
  id: string;
  title: string;
  price: number;
  is_free: boolean;
  product_type: "karya" | "produk" | "jasa";
  category: string;
  image_url?: string;
  download_url?: string;
  view_count?: number;
  owner_name?: string;
  owner_id?: string;
}

const ProductCard = ({
  id,
  title,
  price,
  is_free,
  product_type,
  category,
  image_url,
  download_url,
  view_count,
  owner_name,
  owner_id,
}: ProductCardProps) => {
  const typeColors = {
    karya: "bg-blue-500/10 text-blue-600 border-blue-200",
    produk: "bg-green-500/10 text-green-600 border-green-200",
    jasa: "bg-purple-500/10 text-purple-600 border-purple-200",
  };

  return (
    <Link to={`/marketplace/${id}`}>
      <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 h-full">
        <div className="aspect-square relative overflow-hidden bg-muted">
          {image_url ? (
            <img
              src={image_url}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <span className="text-4xl">📦</span>
            </div>
          )}
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-wrap gap-1">
            <Badge variant="secondary" className={typeColors[product_type]}>
              {PRODUCT_TYPE_LABELS[product_type]}
            </Badge>
            {is_free && (
              <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                GRATIS
              </Badge>
            )}
            {download_url && (
              <Badge variant="secondary" className="bg-orange-500/10 text-orange-600 border-orange-200">
                <Download className="w-3 h-3 mr-1" />
                Download
              </Badge>
            )}
          </div>
        </div>
        
        <CardContent className="p-4">
          <h3 className="font-semibold text-foreground line-clamp-2 mb-1 group-hover:text-primary transition-colors">
            {title}
          </h3>
          <p className="text-xs text-muted-foreground mb-2">{category}</p>
          
          <div className="flex items-center justify-between">
            <span className={`font-bold ${is_free ? 'text-primary' : 'text-foreground'}`}>
              {formatPrice(is_free ? 0 : price)}
            </span>
            {view_count !== undefined && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {view_count}
              </span>
            )}
          </div>
          
          {owner_name && (
            <p className="text-xs text-muted-foreground mt-2 truncate">
              oleh{" "}
              {owner_id ? (
                <Link 
                  to={`/marketplace/seller/${owner_id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-primary hover:underline"
                >
                  {owner_name}
                </Link>
              ) : (
                owner_name
              )}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
};

export default ProductCard;
