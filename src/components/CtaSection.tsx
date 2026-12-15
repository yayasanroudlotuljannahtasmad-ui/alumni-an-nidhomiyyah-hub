import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const CtaSection = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-primary">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-lg sm:text-2xl text-gold mb-3 sm:mb-4" dir="rtl">
            إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ
          </p>
          <p className="text-xs sm:text-sm text-white/75 mb-4">
            &ldquo;Sesungguhnya orang-orang mukmin itu bersaudara.&rdquo;
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-3 sm:mb-4">
            Mari Bergabung dalam KASAN
          </h2>
          <div className="w-16 sm:w-20 h-1 bg-gold mx-auto rounded-full mb-4 sm:mb-6" />
          <p className="text-sm sm:text-base text-white/90 leading-relaxed mb-6 sm:mb-8">
            Alumni lama maupun baru, kami menantikan kehadiran Anda. Daftarkan
            diri di direktori resmi dan mari berbagi manfaat bersama.
          </p>
          <Button asChild size="lg" className="w-full sm:w-auto min-h-[46px] bg-gold text-primary hover:bg-gold/90 font-semibold">
            <Link to="/auth">Daftar Sekarang</Link>
          </Button>
          <p className="text-xs sm:text-sm text-white/75 mt-5">
            Ingin berinfaq?{" "}
            <Link to="/dashboard/donations" className="underline text-gold hover:text-gold/80">
              Salurkan lewat menu Donasi
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
};

export default CtaSection;
