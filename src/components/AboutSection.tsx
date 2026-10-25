import { Card, CardContent } from "@/components/ui/card";

const AboutSection = () => {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Apa itu KASAN?
            </h2>
            <div className="w-20 h-1 bg-gold mx-auto rounded-full" />
          </div>

          <Card className="border-2 border-primary/10">
            <CardContent className="p-8 md:p-12 space-y-5 text-foreground/80 leading-relaxed">
              <p className="text-lg">
                <span className="font-bold text-foreground">
                  KASAN (Keluarga Alumni Santri An-Nidhomiyyah)
                </span>{" "}
                adalah organisasi resmi yang menaungi para alumni Pondok
                Pesantren An-Nidhomiyyah Al-Hasani, Tuban, Jawa Timur.
              </p>
              <p>
                Lahir dari kerinduan akan kebersamaan di bawah naungan
                pesantren, KASAN menjadi rumah bagi para santri yang telah
                menyebar ke berbagai penjuru — untuk tetap terhubung, saling
                menguatkan, dan kembali berkontribusi kepada almamater
                kecilnya.
              </p>
              <p>
                Melalui platform digital ini, setiap alumni dapat terdaftar
                dalam direktori resmi, mengikuti kabar dan kajian keislaman,
                berpartisipasi dalam kegiatan sosial, hingga mengembangkan
                usaha melalui marketplace alumni. Semua demi satu tujuan:
                menjaga silaturahmi dan mengamalkan nilai-nilai pesantren
                dalam kehidupan nyata.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
