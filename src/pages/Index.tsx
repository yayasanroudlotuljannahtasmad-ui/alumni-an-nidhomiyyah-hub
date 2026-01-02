import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import NewsSection from "@/components/NewsSection";
import AnnouncementsList from "@/components/AnnouncementsList";
import GalleryCarousel from "@/components/GalleryCarousel";
import VideoSection from "@/components/VideoSection";
import FeaturedProducts from "@/components/FeaturedProducts";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        
        {/* Public Announcements */}
        <section className="py-6 md:py-12 bg-muted/30">
          <div className="container mx-auto px-4 max-w-4xl">
            <AnnouncementsList visibility="public" limit={3} />
          </div>
        </section>
        
        <NewsSection />
        
        <FeaturedProducts />
        
        <GalleryCarousel />
        
        <VideoSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
