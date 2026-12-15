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
    <section className="py-10 sm:py-14 bg-muted/30 border-b border-border/60">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            Layanan KASAN
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Menu utama untuk anggota alumni dan masyarakat.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {programs.map((program) => (
            <Link key={program.title} to={program.to} className="group">
              <Card className="h-full border border-primary/15 hover:border-primary/40 transition-colors">
                <CardContent className="p-4 sm:p-5 flex flex-col h-full">
                  <div className="inline-flex self-start p-2 rounded-md bg-emeraldLight mb-3">
                    <program.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                    {program.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-snug mb-3 flex-1">
                    {program.description}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    Buka
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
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
