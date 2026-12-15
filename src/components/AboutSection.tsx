const pillars = [
  {
    title: "Ukhuwah",
    description:
      "Menjaga silaturahmi antarsantri lintas angkatan dan daerah agar tetap saling mengenal.",
  },
  {
    title: "Ilmu",
    description:
      "Berbagi kabar pesantren, tulisan keislaman, serta kajian fiqh, tafsir, dan hadits.",
  },
  {
    title: "Amal",
    description:
      "Menggerakkan kegiatan sosial, infaq rutin, dan lapak usaha milik alumni.",
  },
];

const AboutSection = () => {
  return (
    <section className="py-10 sm:py-16 bg-muted/25 border-y border-border/60">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="grid md:grid-cols-12 gap-8 md:gap-10 items-start">
          <div className="md:col-span-7 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
              Tentang KASAN
            </h2>
            <p className="text-sm sm:text-base text-foreground/85 leading-relaxed">
              <span className="font-semibold text-foreground">
                KASAN (Keluarga Alumni Santri An-Nidhomiyyah)
              </span>{" "}
              adalah organisasi alumni Pondok Pesantren An-Nidhomiyyah
              Al-Hasani, Tuban, Jawa Timur.
            </p>
            <p className="text-sm sm:text-base text-foreground/85 leading-relaxed">
              Berdiri untuk meneruskan perjuangan dan nilai keilmuan
              almaghfurlah{" "}
              <span className="font-semibold text-foreground">
                KH. Ahmad Musyaffa&apos;
              </span>
              , KASAN menghimpun alumni yang tersebar di berbagai daerah dalam
              satu direktori resmi agar mudah berkoordinasi dalam kegiatan
              sosial, pengajian, dan pemberdayaan ekonomi.
            </p>
          </div>

          <div className="md:col-span-5 divide-y divide-border border-y border-border">
            {pillars.map((pillar) => (
              <div key={pillar.title} className="py-4">
                <h3 className="text-base font-bold text-primary mb-1">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
