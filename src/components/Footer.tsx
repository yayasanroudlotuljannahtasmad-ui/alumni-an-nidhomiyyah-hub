import { Link, useLocation } from "react-router-dom";
import { MapPin, Phone, Mail, Facebook, Instagram, Youtube } from "lucide-react";

const Footer = () => {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');
  
  if (isDashboard) return null;
  
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gold rounded-lg flex items-center justify-center">
                <span className="text-primary font-bold text-lg">AN</span>
              </div>
              <div>
                <div className="font-bold text-sm">PP An-Nidhomiyyah</div>
                <div className="text-xs opacity-80">Al-Hasani Tuban</div>
              </div>
            </div>
            <p className="text-sm opacity-90 leading-relaxed">
              Platform resmi untuk menghubungkan para alumni, berbagi informasi, 
              dan mempererat ukhuwah islamiyah.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold mb-4">Menu Cepat</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-gold transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/berita" className="hover:text-gold transition-colors">
                  Berita
                </Link>
              </li>
              <li>
                <Link to="/galeri" className="hover:text-gold transition-colors">
                  Galeri
                </Link>
              </li>
              <li>
                <Link to="/kegiatan" className="hover:text-gold transition-colors">
                  Kegiatan
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold mb-4">Kontak</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-1 flex-shrink-0" />
                <span>Jl. Kelapa Gading Raya No. 25 Perumnas Tasikmadu Palang</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <span>infokasantuban@gmail.com</span>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="font-bold mb-4">Media Sosial</h3>
            <div className="flex gap-3">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-gold hover:text-primary flex items-center justify-center transition-colors"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-gold hover:text-primary flex items-center justify-center transition-colors"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-gold hover:text-primary flex items-center justify-center transition-colors"
              >
                <Youtube className="h-5 w-5" />
              </a>
            </div>
            <p className="text-xs opacity-80 mt-4">
              Ikuti kami untuk mendapatkan update terbaru
            </p>
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs sm:text-sm opacity-80">
          <p>
            © 2026 KASAN - Pondok Pesantren An-Nidhomiyyah Al-Hasani. Semua hak dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
