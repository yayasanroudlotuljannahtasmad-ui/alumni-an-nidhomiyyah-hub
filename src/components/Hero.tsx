import heroImage from "@/assets/hero-image.jpg";

const Hero = () => {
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
