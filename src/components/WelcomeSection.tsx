import { Card, CardContent } from "@/components/ui/card";

const WelcomeSection = () => {
  return (
    <section className="py-10 sm:py-14 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-6 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3">
              Sambutan Ketua KASAN
            </h2>
            <div className="w-16 sm:w-20 h-1 bg-gold mx-auto rounded-full"></div>
          </div>

          <Card className="border-2 border-primary/10">
            <CardContent className="p-5 sm:p-8 md:p-10">
              <div className="text-center mb-5 sm:mb-6">
                <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-3 sm:mb-4 rounded-full bg-emeraldLight flex items-center justify-center border-2 border-gold/40">
                  <span className="text-xl sm:text-2xl font-bold text-primary">AM</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-foreground mb-1">
                  Ali Muhsin, S.Pd.
                </h3>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                  Ketua KASAN Periode 2026–2029
                </p>
              </div>

              <div className="space-y-3.5 text-sm sm:text-base text-foreground/85 leading-relaxed">
                <p className="font-medium text-foreground">
                  Assalamu&apos;alaikum Warahmatullahi Wabarakatuh,
                </p>

                <p>
                  Saudara-saudaraku para alumni Pondok Pesantren An-Nidhomiyyah
                  Al-Hasani di mana pun berada. Jarak dan kesibukan jangan sampai
                  memutus tali silaturahmi yang dulu kita rajut bersama di
                  pesantren.
                </p>

                <p>
                  Di periode 2026–2029 ini, portal KASAN hadir agar kita lebih
                  mudah saling menyapa, merapikan pendataan alumni lintas
                  angkatan, menggerakkan infaq sosial, serta saling melariskan
                  usaha sesama alumni.
                </p>

                <p>
                  Mari daftarkan diri, lengkapi profil, dan jadikan KASAN sebagai
                  rumah bersama yang membawa keberkahan bagi keluarga besar
                  An-Nidhomiyyah dan masyarakat luas.
                </p>

                <p className="font-semibold text-foreground pt-1">
                  Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default WelcomeSection;
