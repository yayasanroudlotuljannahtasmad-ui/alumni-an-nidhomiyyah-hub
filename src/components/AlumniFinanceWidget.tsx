import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Wallet, History, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Transaction {
  id: string;
  tanggal_transaksi: string;
  tipe: string;
  kategori: string;
  nominal: number;
  keterangan: string;
  fund_type: string;
}

export default function AlumniFinanceWidget() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalGeneral, setTotalGeneral] = useState(0);
  const [totalHaul, setTotalHaul] = useState(0);

  useEffect(() => {
    fetchMyTransactions();
  }, []);

  const fetchMyTransactions = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) return;

      const { data } = await supabase
        .from("transactions")
        .select("*")
        .eq("alumni_id", session.user.id)
        .order("tanggal_transaksi", { ascending: false })
        .limit(5);

      setTransactions(data || []);

      // Calculate total contribution by fund type (only Pemasukan)
      const generalTotal = (data || [])
        .filter(t => t.tipe === "Pemasukan" && (t.fund_type === 'general' || !t.fund_type))
        .reduce((sum, t) => sum + Number(t.nominal), 0);
      
      const haulTotal = (data || [])
        .filter(t => t.tipe === "Pemasukan" && t.fund_type === 'haul')
        .reduce((sum, t) => sum + Number(t.nominal), 0);
      
      setTotalGeneral(generalTotal);
      setTotalHaul(haulTotal);
    } catch (error) {
      console.error("Error fetching transactions:", error);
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

  const getFundBadge = (fundType: string) => {
    if (fundType === 'haul') {
      return <Badge className="bg-amber-500 text-white text-xs">Dana Haul</Badge>;
    }
    return <Badge className="bg-green-600 text-white text-xs">Kas Umum</Badge>;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  const totalContribution = totalGeneral + totalHaul;

  return (
    <div className="space-y-4">
      {/* Total Contribution Card */}
      <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Total Kontribusi Saya</CardTitle>
          <Wallet className="h-5 w-5 text-primary" />
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-primary">{formatCurrency(totalContribution)}</p>
          
          {/* Breakdown by Fund Type */}
          <div className="mt-4 space-y-2 pt-3 border-t">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">💰</span>
                <span className="text-sm text-muted-foreground">Kas Umum</span>
              </div>
              <span className="font-semibold text-green-600">{formatCurrency(totalGeneral)}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">🕌</span>
                <span className="text-sm text-muted-foreground">Dana Haul</span>
              </div>
              <span className="font-semibold text-amber-600">{formatCurrency(totalHaul)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <History className="h-5 w-5" />
          <CardTitle>Riwayat Pembayaran Iuran</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>Belum ada riwayat transaksi</p>
              <p className="text-sm mt-1">Transaksi Anda akan muncul di sini</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-start justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge variant="outline" className="text-xs">
                        {transaction.kategori}
                      </Badge>
                      {getFundBadge(transaction.fund_type || 'general')}
                      <Badge
                        variant={transaction.tipe === "Pemasukan" ? "default" : "destructive"}
                        className="text-xs"
                      >
                        {transaction.tipe}
                      </Badge>
                    </div>
                    <p className="font-medium text-sm">{transaction.keterangan}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(transaction.tanggal_transaksi).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                      })}
                    </p>
                  </div>
                  <div className="text-right ml-4">
                    <p
                      className={`font-bold text-lg ${
                        transaction.tipe === "Pemasukan" ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {transaction.tipe === "Pemasukan" ? "+" : "-"}
                      {formatCurrency(transaction.nominal)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {transactions.length > 0 && (
            <Button 
              variant="ghost" 
              className="w-full mt-4 group"
              onClick={() => navigate("/dashboard/donations")}
            >
              Lihat Riwayat Lengkap
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}