import { Card, CardContent } from "@/components/ui/card";

const WelcomeSection = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Sambutan Pengasuh
            </h2>
            <div className="w-20 h-1 bg-gold mx-auto rounded-full"></div>
          </div>

          <Card className="border-2 border-primary/10">
            <CardContent className="p-8 md:p-12">
              <div className="text-center mb-6">
                <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-emeraldLight flex items-center justify-center">
                  <span className="text-3xl text-primary">ح</span>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">
                  Al-Ustadz KH. Muhammad Al-Hasani
                </h3>
                <p className="text-sm text-muted-foreground">Pengasuh PP An-Nidhomiyyah</p>
              </div>

              <div className="space-y-4 text-foreground/80 leading-relaxed">
                <p className="text-lg italic text-center mb-6">
                  "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ"
                </p>
                
                <p>
                  Assalamu'alaikum Warahmatullahi Wabarakatuh,
                </p>

                <p>
                  Alhamdulillah, segala puji bagi Allah SWT yang telah memberikan kita nikmat 
                  iman dan Islam. Shalawat serta salam semoga tercurah kepada Nabi Muhammad SAW, 
                  keluarga, dan para sahabatnya.
                </p>

                <p>
                  Platform alumni ini merupakan wujud komitmen kita untuk menjaga silaturahmi 
                  dan ukhuwah islamiyah di antara para alumni. Semoga dengan adanya wadah ini, 
                  nilai-nilai pesantren yang telah tertanam dapat terus diamalkan dan disebarluaskan 
                  di masyarakat.
                </p>

                <p>
                  Mari kita bersama-sama membangun jaringan alumni yang kuat, saling mendukung, 
                  dan memberikan manfaat bagi agama, bangsa, dan negara.
                </p>

                <p className="font-semibold">
                  Wassalamu'alaikum Warahmatullahi Wabarakatuh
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
