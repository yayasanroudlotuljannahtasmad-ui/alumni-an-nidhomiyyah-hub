import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import WelcomeSection from "@/components/WelcomeSection";
import AboutSection from "@/components/AboutSection";
import ValuePillars from "@/components/ValuePillars";
import StatsSection from "@/components/StatsSection";
import ProgramSection from "@/components/ProgramSection";
import NewsSection from "@/components/NewsSection";
import AnnouncementsList from "@/components/AnnouncementsList";
import FeaturedProducts from "@/components/FeaturedProducts";
import GalleryCarousel from "@/components/GalleryCarousel";
import VideoSection from "@/components/VideoSection";
import CtaSection from "@/components/CtaSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />

        <ProgramSection />

        <WelcomeSection />

        <AboutSection />

        <ValuePillars />

        {/* Public Announcements */}
        <section className="py-6 sm:py-10 bg-muted/30">
          <div className="container mx-auto px-4 max-w-4xl">
            <AnnouncementsList visibility="public" limit={3} />
          </div>
        </section>

        <StatsSection />

        <NewsSection />

        <FeaturedProducts />

        <GalleryCarousel />

        <VideoSection />

        <CtaSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
