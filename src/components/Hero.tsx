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
        .maybeSingle();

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
    <section className="relative min-h-[500px] sm:min-h-[560px] flex items-end sm:items-center overflow-hidden">
      {/* Hero background image */}
      <img
        src={heroImage}
        alt="Keluarga Alumni Santri An-Nidhomiyyah"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Directional scrim for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/80 to-primary/35 sm:bg-gradient-to-r sm:from-primary/95 sm:via-primary/80 sm:to-primary/30" />

      {/* Copy overlay */}
      <div className="relative z-10 container mx-auto px-4 py-10 sm:py-16">
        <div className="max-w-xl text-left">
          <p className="text-base sm:text-xl text-gold mb-2 sm:mb-3" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3 sm:mb-4 leading-[1.15] tracking-tight">
            Keluarga Alumni Santri An-Nidhomiyyah
          </h1>
          <p className="text-sm sm:text-base text-white/90 mb-6 leading-relaxed">
            Portal resmi alumni PP An-Nidhomiyyah Al-Hasani, Tuban untuk
            direktori angkatan, kabar kegiatan, infaq sosial, dan lapak usaha
            sesama alumni.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto min-h-[46px] bg-gold text-primary hover:bg-gold/90 font-semibold"
            >
              <Link to="/auth">Gabung Anggota</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="w-full sm:w-auto min-h-[46px] bg-white/15 border border-white/70 text-white hover:bg-white/25 hover:text-white font-semibold"
            >
              <Link to="/dashboard/donations">Salurkan Donasi</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
