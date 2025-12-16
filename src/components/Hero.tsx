import { useState, useEffect } from "react";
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
    <section className="relative h-[50vh] md:min-h-[700px] flex items-center overflow-hidden">
      {/* Hero background image - clean without text overlay */}
      <img 
        src={heroImage} 
        alt="Keluarga Alumni Santri An-Nidhomiyyah" 
        className="absolute inset-0 w-full h-full object-cover"
      />
    </section>
  );
};

export default Hero;