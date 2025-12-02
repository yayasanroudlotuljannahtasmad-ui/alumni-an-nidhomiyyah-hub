import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface GalleryItem {
  id: string;
  image_url: string;
  caption: string | null;
  event_date: string | null;
  created_at: string;
}

const Galeri = () => {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from("gallery")
        .select("*")
        .order("created_at", { ascending: false });

      setGallery(data || []);
    } catch (error) {
      console.error("Error fetching gallery:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="hero-gradient text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Galeri Foto
            </h1>
            <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
              Dokumentasi kegiatan dan momen berharga di pesantren
            </p>
          </div>
        </section>

        {/* Photo Gallery */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="aspect-square w-full rounded-xl" />
                ))}
              </div>
            ) : gallery.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">
                  Belum ada dokumentasi kegiatan
                </p>
              </div>
            ) : (
              <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
                {gallery.map((item) => (
                  <div
                    key={item.id}
                    className="break-inside-avoid group cursor-pointer"
                  >
                    <div className="relative rounded-xl overflow-hidden">
                      <img
                        src={item.image_url}
                        alt={item.caption || "Foto kegiatan"}
                        className="w-full h-auto object-cover"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors"></div>
                      {(item.caption || item.event_date) && (
                        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                          {item.event_date && (
                            <span className="inline-block px-3 py-1 bg-gold text-primary text-xs font-semibold rounded-full mb-2">
                              {format(new Date(item.event_date), "d MMMM yyyy", {
                                locale: id,
                              })}
                            </span>
                          )}
                          {item.caption && (
                            <h3 className="text-white font-bold text-lg">
                              {item.caption}
                            </h3>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default Galeri;
