import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const CtaSection = () => {
  return (
    <section className="py-12 sm:py-16 bg-primary">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-lg sm:text-xl text-gold mb-2" dir="rtl">
              إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2 tracking-tight">
              Daftarkan Diri di Direktori Alumni
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Lengkapi data angkatan dan domisili Anda agar lebih mudah
              terhubung dengan sesama alumni An-Nidhomiyyah.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto min-h-[46px] bg-gold text-primary hover:bg-gold/90 font-semibold"
            >
              <Link to="/auth">Daftar Sekarang</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaSection;
