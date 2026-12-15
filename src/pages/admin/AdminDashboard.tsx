import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CheckCircle, Newspaper, Wallet, Coins, TrendingUp, TrendingDown, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";
import { id } from "date-fns/locale";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from "recharts";

interface Transaction {
  id: string;
  tanggal_transaksi: string;
  keterangan: string;
  tipe: string;
  nominal: number;
  fund_type: string | null;
}

interface AuditLog {
  id: string;
  created_at: string;
  action_type: string;
  target_module: string;
  details: string;
}

interface MonthlyData {
  month: string;
  pemasukan: number;
  pengeluaran: number;
}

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
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [recentActivities, setRecentActivities] = useState<AuditLog[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);

  useEffect(() => {
    fetchStats();
    fetchRecentTransactions();
    fetchRecentActivities();
    fetchMonthlyData();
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

  const fetchRecentTransactions = async () => {
    try {
      const { data } = await supabase
        .from("transactions")
        .select("id, tanggal_transaksi, keterangan, tipe, nominal, fund_type")
        .order("tanggal_transaksi", { ascending: false })
        .limit(5);

      if (data) {
        setRecentTransactions(data);
      }
    } catch (error) {
      console.error("Error fetching recent transactions:", error);
    }
  };

  const fetchRecentActivities = async () => {
    try {
      const { data } = await supabase
        .from("audit_logs")
        .select("id, created_at, action_type, target_module, details")
        .order("created_at", { ascending: false })
        .limit(5);

      if (data) {
        setRecentActivities(data);
      }
    } catch (error) {
      console.error("Error fetching recent activities:", error);
    }
  };

  const fetchMonthlyData = async () => {
    try {
      // Get last 6 months of data
      const months: MonthlyData[] = [];
      
      for (let i = 5; i >= 0; i--) {
        const monthDate = subMonths(new Date(), i);
        const start = startOfMonth(monthDate);
        const end = endOfMonth(monthDate);
        
        const { data } = await supabase
          .from("transactions")
          .select("tipe, nominal")
          .gte("tanggal_transaksi", start.toISOString().split('T')[0])
          .lte("tanggal_transaksi", end.toISOString().split('T')[0]);

        let pemasukan = 0;
        let pengeluaran = 0;

        if (data) {
          data.forEach((t) => {
            if (t.tipe === "Pemasukan") {
              pemasukan += Number(t.nominal);
            } else {
              pengeluaran += Number(t.nominal);
            }
          });
        }

        months.push({
          month: format(monthDate, "MMM", { locale: id }),
          pemasukan,
          pengeluaran,
        });
      }

      setMonthlyData(months);
    } catch (error) {
      console.error("Error fetching monthly data:", error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatShortCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}jt`;
    }
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(0)}rb`;
    }
    return amount.toString();
  };

  const formatCompactCurrency = (amount: number) => {
    const absAmount = Math.abs(amount);
    const prefix = amount < 0 ? '-' : '';
    
    if (absAmount >= 1000000000) {
      return `${prefix}Rp ${(absAmount / 1000000000).toFixed(1)}M`;
    }
    if (absAmount >= 1000000) {
      return `${prefix}Rp ${(absAmount / 1000000).toFixed(1)}jt`;
    }
    if (absAmount >= 1000) {
      return `${prefix}Rp ${(absAmount / 1000).toFixed(0)}rb`;
    }
    return `${prefix}Rp ${absAmount}`;
  };

  const getActionBadge = (actionType: string) => {
    const styles: Record<string, string> = {
      CREATE: "bg-green-500/20 text-green-200 border-green-500/30",
      UPDATE: "bg-blue-500/20 text-blue-200 border-blue-500/30",
      DELETE: "bg-red-500/20 text-red-200 border-red-500/30",
      LOGIN: "bg-purple-500/20 text-purple-200 border-purple-500/30",
    };
    return styles[actionType] || "bg-gray-500/20 text-gray-200 border-gray-500/30";
  };

  const statCards = [
    {
      title: "Alumni Menunggu Verifikasi",
      value: stats.pendingAlumni,
      icon: Users,
      cardBg: "bg-gradient-to-br from-orange-500 to-orange-600",
      iconBg: "bg-white/20",
      onClick: () => navigate("/admin/alumni"),
    },
    {
      title: "Total Alumni Terverifikasi",
      value: stats.totalAlumni,
      icon: CheckCircle,
      cardBg: "bg-gradient-to-br from-emerald-500 to-emerald-600",
      iconBg: "bg-white/20",
    },
    {
      title: "Total Artikel",
      value: stats.totalArticles,
      icon: Newspaper,
      cardBg: "bg-gradient-to-br from-blue-500 to-blue-600",
      iconBg: "bg-white/20",
    },
    {
      title: "Saldo Kas Umum",
      value: formatCompactCurrency(stats.balanceGeneral),
      icon: Wallet,
      cardBg: "bg-gradient-to-br from-amber-500 to-amber-600",
      iconBg: "bg-white/20",
    },
    {
      title: "Saldo Dana Haul",
      value: formatCompactCurrency(stats.balanceHaul),
      icon: Coins,
      cardBg: "bg-gradient-to-br from-purple-500 to-purple-600",
      iconBg: "bg-white/20",
    },
  ];

  const chartConfig = {
    pemasukan: {
      label: "Pemasukan",
      color: "hsl(142, 76%, 36%)",
    },
    pengeluaran: {
      label: "Pengeluaran",
      color: "hsl(0, 84%, 60%)",
    },
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-5">
          <Skeleton className="h-80 lg:col-span-3" />
          <Skeleton className="h-80 lg:col-span-2" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-x-hidden">
      <div>
        <h1 className="text-xl sm:text-3xl font-bold text-foreground">Dashboard Admin</h1>
        <p className="text-muted-foreground">
          Selamat datang di panel administrasi Alumni An-Nidhomiyyah
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
        {statCards.map((card, index) => (
          <Card
            key={index}
            className={`${card.cardBg} border-0 text-white min-w-0 ${index === statCards.length - 1 ? "col-span-2 md:col-span-1" : ""} ${card.onClick ? "cursor-pointer hover:shadow-xl hover:scale-[1.02] transition-all" : ""}`}
            onClick={card.onClick}
          >
            <CardHeader className="flex flex-row items-center justify-between p-3 pb-1 sm:p-6 sm:pb-2 min-w-0">
              <CardTitle className="text-xs sm:text-sm font-medium text-white/90 truncate pr-1">
                {card.title}
              </CardTitle>
              <div className={`p-1.5 sm:p-2 rounded-full ${card.iconBg} flex-shrink-0`}>
                <card.icon className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0 min-w-0">
              <div className="text-lg sm:text-2xl font-bold text-white truncate">
                {card.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart and Activities Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {/* Financial Chart */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Grafik Keuangan 6 Bulan Terakhir
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[200px] sm:h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 10, right: 5, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    tickFormatter={(value) => formatShortCurrency(value)}
                    tick={{ fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    width={40}
                  />
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Bar 
                    dataKey="pemasukan" 
                    fill="hsl(142, 76%, 36%)" 
                    radius={[4, 4, 0, 0]}
                    name="Pemasukan"
                  />
                  <Bar 
                    dataKey="pengeluaran" 
                    fill="hsl(0, 84%, 60%)" 
                    radius={[4, 4, 0, 0]}
                    name="Pengeluaran"
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Aktivitas Terakhir
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivities.length === 0 ? (
              <p className="text-muted-foreground text-sm">Belum ada aktivitas</p>
            ) : (
              recentActivities.map((activity) => (
                <div key={activity.id} className="flex flex-col gap-1 border-b border-border pb-2 last:border-0">
                  <div className="flex items-center justify-between gap-2">
                    <Badge className={`text-xs ${getActionBadge(activity.action_type)}`}>
                      {activity.action_type}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(activity.created_at), "dd/MM HH:mm")}
                    </span>
                  </div>
                  <p className="text-sm text-foreground line-clamp-1">{activity.details}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Transaksi Terakhir
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentTransactions.length === 0 ? (
            <p className="text-muted-foreground text-sm">Belum ada transaksi</p>
          ) : (
            <div className="space-y-3">
              {recentTransactions.map((transaction) => (
                <div 
                  key={transaction.id} 
                  className="flex items-center justify-between p-2 sm:p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className={`p-1.5 sm:p-2 rounded-full ${transaction.tipe === 'Pemasukan' ? 'bg-green-100' : 'bg-red-100'}`}>
                      {transaction.tipe === 'Pemasukan' ? (
                        <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm sm:text-base font-medium text-foreground line-clamp-1">{transaction.keterangan}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(transaction.tanggal_transaksi), "dd MMM yyyy", { locale: id })}
                        {transaction.fund_type === 'haul' && (
                          <Badge variant="outline" className="ml-2 text-xs">Haul</Badge>
                        )}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm sm:text-base font-semibold ${transaction.tipe === 'Pemasukan' ? 'text-green-600' : 'text-red-600'}`}>
                    {transaction.tipe === 'Pemasukan' ? '+' : '-'}{formatCurrency(transaction.nominal)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
