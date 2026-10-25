import { Users, BookOpen, HeartHandshake } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const pillars = [
  {
    icon: Users,
    title: "Ukhuwah",
    subtitle: "Ikatan Persaudaraan",
    description:
      "Mempererat tali silaturahmi antarsantri, lintasi angkatan dan tempat tinggal, sebagaimana tali persaudaraan yang ditanamkan pesantren sejak dahulu.",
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
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Nilai &amp; Tujuan Kami
          </h2>
          <div className="w-20 h-1 bg-gold mx-auto rounded-full mb-4" />
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Tiga pilar yang menjadi pijakan setiap langkah dan kegiatan KASAN.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {pillars.map((pillar) => (
            <Card
              key={pillar.title}
              className="text-center hover:shadow-lg transition-shadow border-2 border-primary/10"
            >
              <CardContent className="p-8">
                <div className="inline-flex p-4 rounded-full bg-emeraldLight mb-5">
                  <pillar.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-1">
                  {pillar.title}
                </h3>
                <p className="text-sm font-semibold text-gold mb-3">
                  {pillar.subtitle}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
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
