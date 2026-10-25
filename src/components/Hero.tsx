import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import heroImageFallback from "@/assets/hero-image.jpg";

const Hero = () => {
  const [heroImage, setHeroImage] = useState<string>(heroImageFallback);

  useEffect(() => {
    fetchActiveHero();
  }, []);

  const fetchActiveHero = async () => {
    try {
      const { data, error } = await supabase
        .from("hero_settings")
        .select("image_url")
        .eq("is_active", true)
        .single();

      if (error) {
        // No active hero or error, use fallback
        console.log("Using fallback hero image");
        return;
      }

      if (data?.image_url) {
        setHeroImage(data.image_url);
      }
    } catch (error) {
      console.error("Error fetching hero:", error);
    }
  };

  return (
    <section className="relative min-h-[70vh] md:min-h-[700px] flex items-center overflow-hidden">
      {/* Hero background image */}
      <img
        src={heroImage}
        alt="Keluarga Alumni Santri An-Nidhomiyyah"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Overlay gradient for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-primary/40" />

      {/* Copy overlay */}
      <div className="relative z-10 container mx-auto px-4 py-16 text-center">
        <p className="text-lg md:text-2xl text-gold mb-4" dir="rtl">
          بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
        </p>
        <p className="text-sm md:text-base font-semibold uppercase tracking-widest text-white/80 mb-3">
          Selamat Datang di KASAN
        </p>
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
          Merawat Ukhuwah,
          <br className="hidden md:block" /> Menebar Manfaat
        </h1>
        <p className="text-sm md:text-lg text-white/90 max-w-2xl mx-auto mb-8 leading-relaxed">
          Wadah resmi Keluarga Alumni Santri Pondok Pesantren An-Nidhomiyyah
          Al-Hasani Tuban — mempererat silaturahmi, menumbuhkan ekonomi umat,
          dan berkhidmat untuk agama, bangsa, dan negara.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild size="lg" className="w-full sm:w-auto bg-gold text-primary hover:bg-gold/90 font-semibold">
            <Link to="/auth">Gabung Jadi Anggota</Link>
          </Button>
          <Button asChild size="lg" variant="ghost" className="w-full sm:w-auto bg-white/15 border border-white/70 text-white hover:bg-white/25 hover:text-white font-semibold">
            <Link to="/dashboard/donations">Salurkan Donasi</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
