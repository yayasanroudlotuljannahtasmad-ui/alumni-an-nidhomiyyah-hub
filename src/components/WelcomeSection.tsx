const WelcomeSection = () => {
  return (
    <section className="py-10 sm:py-16 bg-background">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="border-l-4 border-gold pl-4 sm:pl-6 mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            Sambutan Ketua KASAN
          </h2>
          <div className="flex items-center gap-3 mt-3">
            <div className="w-11 h-11 rounded-full bg-emeraldLight flex items-center justify-center border border-primary/20 flex-shrink-0">
              <span className="text-sm font-bold text-primary">AM</span>
            </div>
            <div>
              <p className="text-base font-bold text-foreground leading-tight">
                Ali Muhsin, S.Pd.
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Ketua KASAN Periode 2026-2029
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 text-sm sm:text-base text-foreground/85 leading-relaxed max-w-[65ch]">
          <p className="font-medium text-foreground">
            Assalamu&apos;alaikum Warahmatullahi Wabarakatuh,
          </p>

          <p>
            Saudara-saudaraku para alumni Pondok Pesantren An-Nidhomiyyah
            Al-Hasani di mana pun berada. Kesibukan kerja dan jarak tempat
            tinggal tidak boleh memutus silaturahmi yang dulu kita bangun di
            pesantren.
          </p>

          <p>
            Pada masa khidmat 2026-2029 ini, kami merapikan kembali pendataan
            alumni lintas angkatan lewat portal KASAN agar komunikasi antar
            alumni lebih mudah, infaq sosial lebih terarah, dan usaha milik
            alumni saling dikenal.
          </p>

          <p>
            Silakan daftarkan diri dan lengkapi profil masing-masing agar kita
            bisa terus saling membantu dan berkontribusi untuk pesantren maupun
            masyarakat sekitar.
          </p>

          <p className="font-semibold text-foreground pt-1">
            Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
          </p>
        </div>
      </div>
    </section>
  );
};

export default WelcomeSection;
