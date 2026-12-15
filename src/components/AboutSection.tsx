import { Card, CardContent } from "@/components/ui/card";

const AboutSection = () => {
  return (
    <section className="py-10 sm:py-14 md:py-20 bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-6 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3">
              Apa itu KASAN?
            </h2>
            <div className="w-16 sm:w-20 h-1 bg-gold mx-auto rounded-full" />
          </div>

          <Card className="border-2 border-primary/10">
            <CardContent className="p-5 sm:p-8 md:p-10 space-y-4 text-sm sm:text-base text-foreground/85 leading-relaxed">
              <p className="text-base sm:text-lg">
                <span className="font-bold text-foreground">
                  KASAN (Keluarga Alumni Santri An-Nidhomiyyah)
                </span>{" "}
                adalah wadah resmi alumni Pondok Pesantren An-Nidhomiyyah
                Al-Hasani, Tuban, Jawa Timur.
              </p>
              <p>
                Berdiri untuk meneruskan perjuangan dan nilai keilmuan
                almaghfurlah{" "}
                <span className="font-semibold text-foreground">
                  KH. Ahmad Musyaffa&apos;
                </span>
                , KASAN menyatukan kembali para santri yang kini tersebar di
                berbagai daerah agar tetap terhubung dan saling menguatkan.
              </p>
              <p>
                Lewat portal ini, alumni dapat terdata di direktori resmi,
                mengikuti kabar pesantren, berpartisipasi dalam kegiatan sosial
                dan infaq bulanan, serta mempromosikan usaha di marketplace
                alumni.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
