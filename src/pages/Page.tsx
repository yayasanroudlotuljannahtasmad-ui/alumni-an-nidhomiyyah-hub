import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import DOMPurify from "dompurify";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NotFound from "@/pages/NotFound";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";

interface Page {
  id: string;
  title: string;
  slug: string;
  category: 'about' | 'services' | 'programs';
  content: string;
  is_published: boolean;
}

const categoryLabels = {
  about: "Tentang Kasan",
  services: "Layanan",
  programs: "Program",
};

export default function Page() {
  const { slug } = useParams();
  const [page, setPage] = useState<Page | null>(null);
  const [relatedPages, setRelatedPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPage();
  }, [slug]);

  const fetchPage = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("pages")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setPage(null);
        return;
      }

      setPage(data);

      const { data: related } = await supabase
        .from("pages")
        .select("*")
        .eq("category", data.category)
        .eq("is_published", true)
        .neq("id", data.id)
        .order("title");

      setRelatedPages(related || []);
    } catch (error) {
      console.error("Error fetching page:", error);
      setPage(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <div className="container mx-auto px-4 py-8 max-w-6xl">
            <Skeleton className="h-8 w-full max-w-md mb-6" />
            <Skeleton className="h-12 w-full max-w-2xl mb-4" />
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
              <div>
                <Skeleton className="h-48 w-full" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!page) return <NotFound />;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          {/* Breadcrumb */}
          <Breadcrumb className="mb-6">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/">Beranda</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink>{categoryLabels[page.category]}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{page.title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="md:col-span-2">
              <Card>
                <CardContent className="p-6 md:p-8">
                  <h1 className="text-3xl md:text-4xl font-bold mb-6 text-primary">
                    {page.title}
                  </h1>
                  <div
                    className="prose prose-emerald max-w-none"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(page.content) }}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Sidebar - Related Pages */}
            {relatedPages.length > 0 && (
              <div className="md:block hidden">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-4 text-lg">
                      Menu Lain di {categoryLabels[page.category]}
                    </h3>
                    <nav className="space-y-1">
                      {relatedPages.map((relatedPage) => (
                        <Link
                          key={relatedPage.id}
                          to={`/p/${relatedPage.slug}`}
                          className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors group"
                        >
                          <span className="text-sm">{relatedPage.title}</span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                        </Link>
                      ))}
                    </nav>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          {/* Mobile Related Pages */}
          {relatedPages.length > 0 && (
            <Card className="md:hidden mt-6">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">
                  Menu Lain di {categoryLabels[page.category]}
                </h3>
                <nav className="space-y-1">
                  {relatedPages.map((relatedPage) => (
                    <Link
                      key={relatedPage.id}
                      to={`/p/${relatedPage.slug}`}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                    >
                      <span className="text-sm">{relatedPage.title}</span>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  ))}
                </nav>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
