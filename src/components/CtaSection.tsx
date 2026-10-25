import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const CtaSection = () => {
  return (
    <section className="py-16 md:py-24 bg-primary">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xl md:text-2xl text-gold mb-6" dir="rtl">
            إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ
          </p>
          <p className="text-sm text-white/70 mb-4">
            "Sesungguhnya orang beriman itu bersaudara."
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Mari Bergabung dalam KASAN
          </h2>
          <div className="w-20 h-1 bg-gold mx-auto rounded-full mb-6" />
          <p className="text-white/90 leading-relaxed mb-8">
            Baik Anda alumni lama maupun baru, kami menantikan kehadiran Anda.
            Daftarkan diri, pererat ukhuwah, dan mari berbagi manfaat bersama.
          </p>
          <Button asChild size="lg" className="bg-gold text-primary hover:bg-gold/90 font-semibold">
            <Link to="/auth">Daftar Sekarang</Link>
          </Button>
          <p className="text-sm text-white/70 mt-6">
            Ingin berkontribusi? Salurkan infaq Anda melalui menu Donasi.
          </p>
        </div>
      </div>
    </section>
  );
};

export default CtaSection;
