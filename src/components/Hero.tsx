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
    <section className="relative min-h-[520px] sm:min-h-[600px] md:min-h-[660px] flex items-center overflow-hidden">
      {/* Hero background image */}
      <img
        src={heroImage}
        alt="Keluarga Alumni Santri An-Nidhomiyyah"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Overlay gradient for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/85 to-primary/45" />

      {/* Copy overlay */}
      <div className="relative z-10 container mx-auto px-4 py-10 sm:py-16 text-center">
        <p className="text-base sm:text-xl md:text-2xl text-gold mb-2 sm:mb-4" dir="rtl">
          بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
        </p>
        <p className="text-xs sm:text-sm md:text-base font-semibold uppercase tracking-widest text-white/85 mb-2">
          Keluarga Alumni Santri An-Nidhomiyyah
        </p>
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3 sm:mb-4 leading-tight">
          Merawat Ukhuwah,
          <br /> Menebar Manfaat
        </h1>
        <p className="text-sm sm:text-base md:text-lg text-white/90 max-w-xl mx-auto mb-6 sm:mb-8 leading-relaxed">
          Rumah digital alumni Pondok Pesantren An-Nidhomiyyah Al-Hasani Tuban
          — terhubung lintas angkatan, menguatkan ekonomi umat, dan berkhidmat
          untuk sesama.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md sm:max-w-none mx-auto">
          <Button asChild size="lg" className="w-full sm:w-auto min-h-[46px] bg-gold text-primary hover:bg-gold/90 font-semibold">
            <Link to="/auth">Gabung Jadi Anggota</Link>
          </Button>
          <Button asChild size="lg" variant="ghost" className="w-full sm:w-auto min-h-[46px] bg-white/15 border border-white/70 text-white hover:bg-white/25 hover:text-white font-semibold">
            <Link to="/dashboard/donations">Salurkan Donasi</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
