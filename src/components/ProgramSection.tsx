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
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Program &amp; Layanan
          </h2>
          <div className="w-20 h-1 bg-gold mx-auto rounded-full mb-4" />
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Berbagai fasilitas yang kami sediakan untuk para alumni dan
            masyarakat.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {programs.map((program) => (
            <Link key={program.title} to={program.to} className="group">
              <Card className="h-full border-2 border-primary/10 hover:border-gold/60 hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <div className="inline-flex p-3 rounded-lg bg-emeraldLight mb-4">
                    <program.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {program.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                    {program.description}
                  </p>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-gold">
                    Selengkapnya
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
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
