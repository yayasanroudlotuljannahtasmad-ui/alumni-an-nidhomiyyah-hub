import { useEffect, useState } from "react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { 
  LayoutDashboard, 
  Users, 
  Newspaper, 
  ImageIcon, 
  Wallet, 
  LogOut,
  Megaphone,
  FileText,
  FileCode2,
  Download,
  ClipboardList,
  Video,
  Store
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { NavLink } from "@/components/NavLink";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<"admin" | "bendahara" | null>(null);

  useEffect(() => {
    checkAdminAccess();
  }, []);

  useEffect(() => {
    if (userRole === "bendahara") {
      const allowed = ["/admin/finance", "/admin/downloads"];
      if (!allowed.some((p) => location.pathname.startsWith(p))) {
        navigate("/admin/finance", { replace: true });
      }
    }
  }, [userRole, location.pathname, navigate]);

  const checkAdminAccess = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        navigate("/auth");
        return;
      }

      const { data: roles, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id);

      if (error) {
        throw error;
      }

      const isAdmin = roles?.some((r) => r.role === "admin");
      const isBendahara = roles?.some((r) => r.role === "bendahara");

      if (!isAdmin && !isBendahara) {
        toast.error("Akses ditolak. Anda bukan admin atau bendahara.");
        navigate("/dashboard");
        return;
      }

      setUserRole(isAdmin ? "admin" : "bendahara");
    } catch (error) {
      console.error("Error checking admin access:", error);
      navigate("/auth");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Berhasil logout");
    navigate("/");
  };

  const menuGroups = [
    {
      label: "Umum",
      items: [
        { title: "Dashboard", icon: LayoutDashboard, url: "/admin" },
        { title: "Alumni", icon: Users, url: "/admin/alumni" },
        { title: "Log Aktivitas", icon: ClipboardList, url: "/admin/logs" },
      ],
    },
    {
      label: "Konten & Dokumen",
      items: [
        { title: "Hero Image", icon: ImageIcon, url: "/admin/hero" },
        { title: "Pengumuman", icon: Megaphone, url: "/admin/announcements" },
        { title: "Berita", icon: Newspaper, url: "/admin/content" },
        { title: "Halaman", icon: FileText, url: "/admin/pages" },
        { title: "HTML Pages", icon: FileCode2, url: "/admin/html-pages" },
        { title: "Download", icon: Download, url: "/admin/downloads" },
      ],
    },
    {
      label: "Media & Ekonomi",
      items: [
        { title: "Galeri Foto", icon: ImageIcon, url: "/admin/gallery" },
        { title: "Galeri Video", icon: Video, url: "/admin/videos" },
        { title: "Marketplace", icon: Store, url: "/admin/products" },
        { title: "Keuangan", icon: Wallet, url: "/admin/finance" },
      ],
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-4 w-full max-w-md p-4">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      </div>
    );
  }

  if (!userRole) {
    return null;
  }

  const visibleMenuGroups =
    userRole === "bendahara"
      ? [
          {
            label: "Menu Bendahara",
            items: [
              { title: "Keuangan", icon: Wallet, url: "/admin/finance" },
              { title: "Download LPJ", icon: Download, url: "/admin/downloads" },
            ],
          },
        ]
      : menuGroups;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <Sidebar className="border-r">
          <div className="p-4 border-b border-sidebar-border">
            <h2 className="text-lg font-bold text-sidebar-foreground">
              {userRole === "bendahara" ? "Panel Bendahara" : "Admin Panel"}
            </h2>
            <p className="text-xs text-sidebar-foreground/75">KASAN An-Nidhomiyyah</p>
          </div>

          <SidebarContent>
            {visibleMenuGroups.map((group) => (
              <SidebarGroup key={group.label}>
                <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild>
                          <NavLink
                            to={item.url}
                            end={item.url === "/admin"}
                            className="flex items-center gap-2"
                            activeClassName="bg-muted text-primary font-medium"
                          >
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                          </NavLink>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}

            <SidebarGroup className="mt-auto">
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={handleLogout}>
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 min-w-0 flex flex-col">
          <header className="h-14 border-b flex items-center justify-between px-4 bg-background flex-shrink-0">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <span className="text-sm font-medium text-muted-foreground sm:hidden">
                {userRole === "bendahara" ? "Panel Bendahara" : "Admin Panel"}
              </span>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            <Outlet />
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
