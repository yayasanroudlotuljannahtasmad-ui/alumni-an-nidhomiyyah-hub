import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Calendar, MapPin, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const Kegiatan = () => {
  const events = [
    {
      title: "Haul Akbar Masyayikh ke-51",
      date: "15 Desember 2025",
      time: "08:00 - 16:00 WIB",
      location: "Aula Utama Pesantren",
      participants: "Terbuka untuk Umum",
      description: "Peringatan haul para pendiri pesantren dengan rangkaian acara tahlil, dzikir bersama, dan tausiyah dari para kiai.",
      status: "Akan Datang",
    },
    {
      title: "Reuni Alumni Angkatan 2015",
      date: "20 Januari 2025",
      time: "09:00 - 15:00 WIB",
      location: "Gedung Serbaguna",
      participants: "Alumni Angkatan 2015",
      description: "Reuni akbar untuk menjalin kembali silaturahmi dan berbagi pengalaman setelah 10 tahun kelulusan.",
      status: "Pendaftaran Dibuka",
    },
    {
      title: "Santri Mengabdi Musim Liburan",
      date: "1-14 Februari 2025",
      time: "Full Day",
      location: "Berbagai Desa",
      participants: "Santri Senior",
      description: "Program pengabdian masyarakat di desa-desa sekitar dengan kegiatan mengajar dan bakti sosial.",
      status: "Rekrutmen",
    },
    {
      title: "Workshop Digital Marketing",
      date: "5 Februari 2025",
      time: "13:00 - 17:00 WIB",
      location: "Lab Komputer",
      participants: "Alumni & Santri",
      description: "Pelatihan digital marketing dan social media management untuk mengembangkan usaha UMKM.",
      status: "Akan Datang",
    },
    {
      title: "Wisuda Tahfidz Al-Quran",
      date: "1 Maret 2025",
      time: "08:00 - 12:00 WIB",
      location: "Masjid Jami'",
      participants: "Wali Santri & Undangan",
      description: "Wisuda bagi santri yang telah menyelesaikan hafalan 30 juz Al-Quran.",
      status: "Akan Datang",
    },
    {
      title: "Muharram 1447 H",
      date: "7 Juli 2025",
      time: "19:00 - 21:00 WIB",
      location: "Masjid Jami'",
      participants: "Seluruh Santri",
      description: "Peringatan Tahun Baru Islam dengan ceramah dan doa bersama.",
      status: "Akan Datang",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Akan Datang":
        return "bg-primary/10 text-primary";
      case "Pendaftaran Dibuka":
        return "bg-gold/20 text-gold";
      case "Rekrutmen":
        return "bg-accent/20 text-accent-foreground";
      default:
        return "bg-muted text-muted-foreground";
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
              Informasi Kegiatan
            </h1>
            <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
              Jadwal acara, reuni, dan kegiatan pesantren yang akan datang
            </p>
          </div>
        </section>

        {/* Events List */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-6">
              {events.map((event, index) => (
                <Card
                  key={index}
                  className="overflow-hidden hover:shadow-xl transition-shadow"
                >
                  <CardHeader className="bg-muted/30 pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-xl font-bold text-foreground flex-1">
                        {event.title}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(event.status)}`}>
                        {event.status}
                      </span>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-6 space-y-4">
                    <p className="text-muted-foreground text-sm">
                      {event.description}
                    </p>
                    
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center gap-3 text-sm">
                        <Calendar className="h-4 w-4 text-primary" />
                        <span className="text-foreground">{event.date}</span>
                      </div>
                      
                      <div className="flex items-center gap-3 text-sm">
                        <Clock className="h-4 w-4 text-primary" />
                        <span className="text-foreground">{event.time}</span>
                      </div>
                      
                      <div className="flex items-center gap-3 text-sm">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span className="text-foreground">{event.location}</span>
                      </div>
                      
                      <div className="flex items-center gap-3 text-sm">
                        <Users className="h-4 w-4 text-primary" />
                        <span className="text-foreground">{event.participants}</span>
                      </div>
                    </div>
                    
                    {event.status === "Pendaftaran Dibuka" && (
                      <Button className="w-full mt-4">
                        Daftar Sekarang
                      </Button>
                    )}
                    
                    {event.status === "Rekrutmen" && (
                      <Button variant="outline" className="w-full mt-4">
                        Info Selengkapnya
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default Kegiatan;
