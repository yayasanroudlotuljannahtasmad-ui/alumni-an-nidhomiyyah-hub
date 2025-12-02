import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, LogOut, Globe } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import logoImage from "@/assets/logo.png";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const isDashboard = location.pathname.startsWith('/dashboard');

  const navLinks = [
    { name: "Beranda", path: "/" },
    { name: "Berita", path: "/berita" },
    { name: "Galeri", path: "/galeri" },
    { name: "Kegiatan", path: "/kegiatan" },
  ];

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logout berhasil",
      description: "Sampai jumpa kembali!",
    });
    navigate("/");
    setIsOpen(false);
  };

  return (
    <nav className="bg-emerald-900 border-b border-emerald-800 sticky top-0 z-50 backdrop-blur-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            <img src={logoImage} alt="Logo KASAN" className="w-10 h-10 rounded-lg object-cover" />
            <div className="flex flex-col justify-center">
              <div className="font-bold text-white text-lg md:text-xl leading-tight">KASAN</div>
              <div className="text-xs md:text-sm text-white/90 leading-tight">Keluarga Alumni Santri An-Nidhomiyyah</div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {!isDashboard && navLinks.map((link) => (
              <Link key={link.path} to={link.path}>
                <Button variant="ghost" className="text-white hover:text-white hover:bg-emerald-800">
                  {link.name}
                </Button>
              </Link>
            ))}
            {isLoggedIn ? (
              <>
                {isDashboard ? (
                  <Link to="/">
                    <Button variant="ghost" className="ml-2 text-white hover:text-white hover:bg-emerald-800">
                      <Globe className="mr-2 h-4 w-4" />
                      Kembali ke Website
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/dashboard">
                      <Button variant="ghost" className="ml-2 text-white hover:text-white hover:bg-emerald-800">Dashboard</Button>
                    </Link>
                    <Button variant="ghost" onClick={handleLogout} className="ml-2 text-white hover:text-white hover:bg-emerald-800">
                      <LogOut className="mr-2 h-4 w-4" />
                      Keluar
                    </Button>
                  </>
                )}
              </>
            ) : (
              <Link to="/auth">
                <Button className="ml-4 bg-white text-emerald-900 hover:bg-white/90">Masuk</Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="md:hidden">
              <button className="p-2 text-white" aria-label="Toggle menu">
                <Menu size={24} />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] sm:w-[320px]">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="py-6 space-y-1">
                {!isDashboard && navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-3 hover:bg-muted rounded-lg transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
                {isLoggedIn ? (
                  <>
                    {isDashboard ? (
                      <Link to="/" onClick={() => setIsOpen(false)}>
                        <Button variant="ghost" className="w-full justify-start mt-2">
                          <Globe className="mr-2 h-4 w-4" />
                          Kembali ke Website
                        </Button>
                      </Link>
                    ) : (
                      <>
                        <Link to="/dashboard" onClick={() => setIsOpen(false)}>
                          <Button variant="ghost" className="w-full justify-start mt-2">Dashboard</Button>
                        </Link>
                        <Button variant="ghost" onClick={handleLogout} className="w-full justify-start">
                          <LogOut className="mr-2 h-4 w-4" />
                          Keluar
                        </Button>
                      </>
                    )}
                  </>
                ) : (
                  <Link to="/auth" onClick={() => setIsOpen(false)}>
                    <Button className="w-full mt-2">Masuk</Button>
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
