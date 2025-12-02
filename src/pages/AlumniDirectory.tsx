import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Search, Lock, Loader2, Grid3x3, List, Phone, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import { useIsMobile } from "@/hooks/use-mobile";

interface AlumniProfile {
  id: string;
  full_name: string;
  tahun_masuk: number | null;
  tahun_keluar: number | null;
  job: string;
  phone: string;
  address: string;
  avatar_url: string;
}

const AlumniDirectory = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [loading, setLoading] = useState(true);
  const [isVerified, setIsVerified] = useState(false);
  const [alumni, setAlumni] = useState<AlumniProfile[]>([]);
  const [filteredAlumni, setFilteredAlumni] = useState<AlumniProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAlumni, setSelectedAlumni] = useState<AlumniProfile | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "grid">(isMobile ? "list" : "grid");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    checkAccess();
  }, []);

  useEffect(() => {
    filterAlumni();
  }, [searchQuery, alumni]);

  const checkAccess = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate("/auth");
        return;
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('is_verified')
        .eq('id', session.user.id)
        .single();

      if (!profileData?.is_verified) {
        setIsVerified(false);
        setLoading(false);
        return;
      }

      setIsVerified(true);
      await fetchAlumni();
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlumni = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('is_verified', true)
      .order('tahun_masuk', { ascending: false });

    if (data) {
      setAlumni(data);
      setFilteredAlumni(data);
    }
  };

  const filterAlumni = () => {
    if (!searchQuery.trim()) {
      setFilteredAlumni(alumni);
      setCurrentPage(1);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = alumni.filter(
      (person) =>
        person.full_name?.toLowerCase().includes(query) ||
        person.tahun_masuk?.toString().includes(query) ||
        person.tahun_keluar?.toString().includes(query) ||
        person.job?.toLowerCase().includes(query)
    );
    setFilteredAlumni(filtered);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(filteredAlumni.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAlumni = filteredAlumni.slice(startIndex, endIndex);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isVerified) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="pt-6 text-center space-y-4">
              <Lock className="h-16 w-16 mx-auto text-muted-foreground" />
              <h2 className="text-2xl font-bold">Akses Terbatas</h2>
              <p className="text-muted-foreground">
                Direktori alumni hanya dapat diakses oleh pengguna yang telah diverifikasi admin.
                Silakan tunggu proses verifikasi akun Anda.
              </p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 pb-20 container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <h1 className="text-3xl font-serif font-bold text-primary">Direktori Alumni</h1>

          {/* Search Bar & View Toggle */}
          <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-sm py-4 -mx-4 px-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari berdasarkan nama, tahun masuk/keluar, atau pekerjaan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="flex-1"
              >
                <List className="h-4 w-4 mr-2" />
                List
              </Button>
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="flex-1"
              >
                <Grid3x3 className="h-4 w-4 mr-2" />
                Grid
              </Button>
            </div>
          </div>

          {/* Alumni List/Grid View */}
          {viewMode === "grid" ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {paginatedAlumni.map((person) => (
                <Card
                  key={person.id}
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => setSelectedAlumni(person)}
                >
                  <CardContent className="pt-6 text-center space-y-3">
                    <Avatar className="h-20 w-20 mx-auto">
                      <AvatarImage src={person.avatar_url} />
                      <AvatarFallback className="text-xl">
                        {person.full_name?.charAt(0) || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-bold text-sm line-clamp-2">{person.full_name || "Nama tidak tersedia"}</h3>
                      <Badge variant="secondary" className="mt-1">
                        {person.tahun_masuk && person.tahun_keluar 
                          ? `${person.tahun_masuk} - ${person.tahun_keluar}`
                          : person.tahun_masuk 
                          ? `Masuk: ${person.tahun_masuk}`
                          : "N/A"}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-1">
                        {person.job || "Pekerjaan tidak diisi"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedAlumni.map((person) => (
                <Card
                  key={person.id}
                  className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedAlumni(person)}
                >
                  <CardContent className="py-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-12 w-12 flex-shrink-0">
                        <AvatarImage src={person.avatar_url} />
                        <AvatarFallback>
                          {person.full_name?.charAt(0) || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm mb-1">{person.full_name || "Nama tidak tersedia"}</h3>
                        <Badge variant="secondary" className="mb-2 text-xs">
                          {person.tahun_masuk && person.tahun_keluar 
                            ? `${person.tahun_masuk} - ${person.tahun_keluar}`
                            : person.tahun_masuk 
                            ? `Masuk: ${person.tahun_masuk}`
                            : "N/A"}
                        </Badge>
                        <div className="space-y-1 text-xs text-muted-foreground">
                          {person.address && (
                            <div className="flex items-start gap-1">
                              <MapPin className="h-3 w-3 mt-0.5 flex-shrink-0" />
                              <span className="line-clamp-1">{person.address}</span>
                            </div>
                          )}
                          {person.phone && (
                            <div className="flex items-center gap-1">
                              <Phone className="h-3 w-3 flex-shrink-0" />
                              <span>{person.phone}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {filteredAlumni.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Tidak ada alumni yang ditemukan</p>
            </div>
          )}

          {/* Pagination */}
          {filteredAlumni.length > 0 && totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Menampilkan {startIndex + 1}-{Math.min(endIndex, filteredAlumni.length)} dari {filteredAlumni.length} alumni
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-2">
                  <span className="text-sm">
                    Hal {currentPage} dari {totalPages}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Detail Modal */}
      <Dialog open={!!selectedAlumni} onOpenChange={() => setSelectedAlumni(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Profil Alumni</DialogTitle>
          </DialogHeader>
          {selectedAlumni && (
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedAlumni.avatar_url} />
                  <AvatarFallback className="text-xl">
                    {selectedAlumni.full_name?.charAt(0) || "?"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-bold text-lg">{selectedAlumni.full_name}</h3>
                  <Badge variant="secondary">
                    {selectedAlumni.tahun_masuk && selectedAlumni.tahun_keluar 
                      ? `${selectedAlumni.tahun_masuk} - ${selectedAlumni.tahun_keluar}`
                      : selectedAlumni.tahun_masuk 
                      ? `Masuk: ${selectedAlumni.tahun_masuk}`
                      : "N/A"}
                  </Badge>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <p className="text-muted-foreground">Pekerjaan</p>
                  <p className="font-medium">{selectedAlumni.job || "Tidak diisi"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Alamat</p>
                  <p className="font-medium">{selectedAlumni.address || "Tidak diisi"}</p>
                </div>
                {selectedAlumni.phone && (
                  <div>
                    <p className="text-muted-foreground">Nomor WhatsApp</p>
                    <a
                      href={`https://wa.me/${selectedAlumni.phone.replace(/^0/, '62').replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary hover:underline inline-flex items-center gap-1"
                    >
                      <Phone className="h-3 w-3" />
                      {selectedAlumni.phone}
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
      <BottomNav />
    </div>
  );
};

export default AlumniDirectory;
