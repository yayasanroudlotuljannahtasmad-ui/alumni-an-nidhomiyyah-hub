import { lazy, Suspense } from "react";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Public & member routes (lazy-loaded to keep mobile landing bundle small)
const Berita = lazy(() => import("./pages/Berita"));
const ArticleDetail = lazy(() => import("./pages/ArticleDetail"));
const Galeri = lazy(() => import("./pages/Galeri"));
const Videos = lazy(() => import("./pages/Videos"));
const Kegiatan = lazy(() => import("./pages/Kegiatan"));
const Download = lazy(() => import("./pages/Download"));
const Marketplace = lazy(() => import("./pages/Marketplace"));
const MarketplaceDetail = lazy(() => import("./pages/MarketplaceDetail"));
const SellerStorefront = lazy(() => import("./pages/SellerStorefront"));
const Page = lazy(() => import("./pages/Page"));
const PublicHtmlPage = lazy(() => import("./pages/PublicHtmlPage"));
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const EditProfile = lazy(() => import("./pages/EditProfile"));
const AlumniDirectory = lazy(() => import("./pages/AlumniDirectory"));
const MyArticles = lazy(() => import("./pages/MyArticles"));
const MyProducts = lazy(() => import("./pages/MyProducts"));
const DonationsHistory = lazy(() => import("./pages/DonationsHistory"));
const Profile = lazy(() => import("./pages/Profile"));

// Admin routes (lazy-loaded so visitors never download CodeMirror/xlsx/recharts)
const AdminLayout = lazy(() => import("./components/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminAlumni = lazy(() => import("./pages/admin/AdminAlumni"));
const AdminHero = lazy(() => import("./pages/admin/AdminHero"));
const AdminAnnouncements = lazy(() => import("./pages/admin/AdminAnnouncements"));
const AdminContent = lazy(() => import("./pages/admin/AdminContent"));
const AdminPages = lazy(() => import("./pages/admin/AdminPages"));
const AdminHtmlPages = lazy(() => import("./pages/admin/AdminHtmlPages"));
const AdminHtmlPageEditor = lazy(() => import("./pages/admin/AdminHtmlPageEditor"));
const AdminDownloads = lazy(() => import("./pages/admin/AdminDownloads"));
const AdminGallery = lazy(() => import("./pages/admin/AdminGallery"));
const AdminVideos = lazy(() => import("./pages/admin/AdminVideos"));
const AdminProducts = lazy(() => import("./pages/admin/AdminProducts"));
const AdminFinance = lazy(() => import("./pages/admin/AdminFinance"));
const AdminLogs = lazy(() => import("./pages/admin/AdminLogs"));

const queryClient = new QueryClient();

const PageFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
    Memuat halaman...
  </div>
);

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={<PageFallback />}>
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
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
