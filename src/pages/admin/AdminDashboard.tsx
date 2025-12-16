import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CheckCircle, Newspaper, Wallet, Coins } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    pendingAlumni: 0,
    totalAlumni: 0,
    totalArticles: 0,
    balanceGeneral: 0,
    balanceHaul: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Pending alumni
      const { count: pendingCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("is_verified", false);

      // Total verified alumni
      const { count: totalCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("is_verified", true);

      // Total articles
      const { count: articlesCount } = await supabase
        .from("articles")
        .select("*", { count: "exact", head: true });

      // Calculate balance from transactions table with fund_type
      const { data: transactions } = await supabase
        .from("transactions")
        .select("tipe, nominal, fund_type");

      let balanceGeneral = 0;
      let balanceHaul = 0;
      
      if (transactions) {
        transactions.forEach((t) => {
          const amount = Number(t.nominal);
          if (t.fund_type === "haul") {
            if (t.tipe === "Pemasukan") {
              balanceHaul += amount;
            } else {
              balanceHaul -= amount;
            }
          } else {
            // Default to general for legacy data or fund_type='general'
            if (t.tipe === "Pemasukan") {
              balanceGeneral += amount;
            } else {
              balanceGeneral -= amount;
            }
          }
        });
      }

      setStats({
        pendingAlumni: pendingCount || 0,
        totalAlumni: totalCount || 0,
        totalArticles: articlesCount || 0,
        balanceGeneral,
        balanceHaul,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const statCards = [
    {
      title: "Alumni Menunggu Verifikasi",
      value: stats.pendingAlumni,
      icon: Users,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
      onClick: () => navigate("/admin/alumni"),
    },
    {
      title: "Total Alumni Terverifikasi",
      value: stats.totalAlumni,
      icon: CheckCircle,
      color: "text-primary",
      bgColor: "bg-emeraldLight",
    },
    {
      title: "Total Artikel",
      value: stats.totalArticles,
      icon: Newspaper,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Saldo Kas Umum",
      value: formatCurrency(stats.balanceGeneral),
      icon: Wallet,
      color: "text-gold",
      bgColor: "bg-yellow-100",
    },
    {
      title: "Saldo Dana Haul",
      value: formatCurrency(stats.balanceHaul),
      icon: Coins,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ];

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard Admin</h1>
        <p className="text-muted-foreground">
          Selamat datang di panel administrasi Alumni An-Nidhomiyyah
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card, index) => (
          <Card
            key={index}
            className={card.onClick ? "cursor-pointer hover:shadow-lg transition-shadow" : ""}
            onClick={card.onClick}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={`p-2 rounded-full ${card.bgColor}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${card.color}`}>
                {card.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
