import { Users, BookOpen, HeartHandshake } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const pillars = [
  {
    icon: Users,
    title: "Ukhuwah",
    subtitle: "Ikatan Persaudaraan",
    description:
      "Mempererat tali silaturahmi antarsantri lintas angkatan dan daerah, sebagaimana persaudaraan yang ditanamkan di pesantren.",
  },
  {
    icon: BookOpen,
    title: "Ilmu",
    subtitle: "Kajian & Informasi",
    description:
      "Menjadi rujukan kabar alumni, artikel keislaman, kajian fiqh, tafsir, dan hadits yang terus menghidupkan semangat menuntut ilmu.",
  },
  {
    icon: HeartHandshake,
    title: "Amal",
    subtitle: "Kontribusi & Pemberdayaan",
    description:
      "Menggerakkan kegiatan sosial, donasi rutin, dan pemberdayaan ekonomi umat melalui marketplace produk alumni.",
  },
];

const ValuePillars = () => {
  return (
    <section className="py-10 sm:py-14 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-6 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3">
            Nilai &amp; Tujuan Kami
          </h2>
          <div className="w-16 sm:w-20 h-1 bg-gold mx-auto rounded-full mb-3" />
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
            Tiga pilar pijakan setiap langkah dan kegiatan KASAN.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto">
          {pillars.map((pillar) => (
            <Card
              key={pillar.title}
              className="text-center hover:shadow-lg transition-shadow border-2 border-primary/10"
            >
              <CardContent className="p-5 sm:p-8">
                <div className="inline-flex p-3 sm:p-4 rounded-full bg-emeraldLight mb-3 sm:mb-5">
                  <pillar.icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-foreground mb-1">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-gold mb-2 sm:mb-3">
                  {pillar.subtitle}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {pillar.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ValuePillars;
