import { Search, Newspaper, ShoppingBag, CalendarHeart, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";

const programs = [
  {
    icon: Search,
    title: "Direktori Alumni",
    description:
      "Cari dan terhubung dengan alumni terverifikasi dari seluruh angkatan.",
    to: "/dashboard/directory",
  },
  {
    icon: Newspaper,
    title: "Berita & Kajian",
    description:
      "Kabar kegiatan alumni serta artikel keislaman dari para asatidz dan alumni.",
    to: "/berita",
  },
  {
    icon: ShoppingBag,
    title: "Marketplace Alumni",
    description:
      "Dukung ekonomi umat dengan membeli produk karya alumni.",
    to: "/marketplace",
  },
  {
    icon: CalendarHeart,
    title: "Kegiatan & Donasi",
    description:
      "Ikut serta dalam kegiatan sosial dan rutinan infaq bulanan.",
    to: "/kegiatan",
  },
];

const ProgramSection = () => {
  return (
    <section className="py-10 sm:py-14 md:py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-6 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3">
            Layanan Utama KASAN
          </h2>
          <div className="w-16 sm:w-20 h-1 bg-gold mx-auto rounded-full mb-3" />
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
            Akses cepat fitur alumni langsung dari genggaman Anda.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 max-w-6xl mx-auto">
          {programs.map((program) => (
            <Link key={program.title} to={program.to} className="group">
              <Card className="h-full border-2 border-primary/10 hover:border-gold/60 hover:shadow-lg transition-all">
                <CardContent className="p-4 sm:p-6 flex flex-col h-full">
                  <div className="inline-flex self-start p-2.5 sm:p-3 rounded-lg bg-emeraldLight mb-3 sm:mb-4">
                    <program.icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-foreground mb-1.5 sm:mb-2 group-hover:text-primary transition-colors">
                    {program.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-3 flex-1">
                    {program.description}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-gold">
                    Buka
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProgramSection;
