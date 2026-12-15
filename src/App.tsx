import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Berita from "./pages/Berita";
import Galeri from "./pages/Galeri";
import Kegiatan from "./pages/Kegiatan";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import EditProfile from "./pages/EditProfile";
import AlumniDirectory from "./pages/AlumniDirectory";
import MyArticles from "./pages/MyArticles";
import MyProducts from "./pages/MyProducts";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import Marketplace from "./pages/Marketplace";
import MarketplaceDetail from "./pages/MarketplaceDetail";
import SellerStorefront from "./pages/SellerStorefront";
import AdminLayout from "./components/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminAlumni from "./pages/admin/AdminAlumni";
import AdminContent from "./pages/admin/AdminContent";
import AdminGallery from "./pages/admin/AdminGallery";
import AdminFinance from "./pages/admin/AdminFinance";
import AdminAnnouncements from "./pages/admin/AdminAnnouncements";
import AdminPages from "./pages/admin/AdminPages";
import AdminHtmlPages from "./pages/admin/AdminHtmlPages";
import AdminHtmlPageEditor from "./pages/admin/AdminHtmlPageEditor";
import AdminDownloads from "./pages/admin/AdminDownloads";
import PublicHtmlPage from "./pages/PublicHtmlPage";
import Download from "./pages/Download";
import AdminLogs from "./pages/admin/AdminLogs";
import AdminVideos from "./pages/admin/AdminVideos";
import AdminHero from "./pages/admin/AdminHero";
import AdminProducts from "./pages/admin/AdminProducts";
import ArticleDetail from "./pages/ArticleDetail";
import DonationsHistory from "./pages/DonationsHistory";
import Page from "./pages/Page";
import Videos from "./pages/Videos";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/berita" element={<Berita />} />
            <Route path="/berita/:id" element={<ArticleDetail />} />
            <Route path="/galeri" element={<Galeri />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/kegiatan" element={<Kegiatan />} />
            <Route path="/download" element={<Download />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/marketplace/:id" element={<MarketplaceDetail />} />
            <Route path="/marketplace/seller/:id" element={<SellerStorefront />} />
            <Route path="/p/:slug" element={<Page />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/edit-profile" element={<EditProfile />} />
            <Route path="/dashboard/directory" element={<AlumniDirectory />} />
            <Route path="/dashboard/my-articles" element={<MyArticles />} />
            <Route path="/dashboard/my-products" element={<MyProducts />} />
            <Route path="/dashboard/donations" element={<DonationsHistory />} />
            <Route path="/dashboard/profile" element={<Profile />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="alumni" element={<AdminAlumni />} />
              <Route path="hero" element={<AdminHero />} />
              <Route path="announcements" element={<AdminAnnouncements />} />
              <Route path="content" element={<AdminContent />} />
              <Route path="pages" element={<AdminPages />} />
              <Route path="html-pages" element={<AdminHtmlPages />} />
              <Route path="html-pages/:id/edit" element={<AdminHtmlPageEditor />} />
              <Route path="downloads" element={<AdminDownloads />} />
              <Route path="gallery" element={<AdminGallery />} />
              <Route path="videos" element={<AdminVideos />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="finance" element={<AdminFinance />} />
              <Route path="logs" element={<AdminLogs />} />
            </Route>
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="/:slug" element={<PublicHtmlPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
