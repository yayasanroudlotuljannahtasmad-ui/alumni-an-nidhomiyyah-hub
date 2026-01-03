import { useState, useEffect, useCallback, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Download, Save, Target, Edit2, Check, X, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import * as XLSX from 'xlsx';

interface Alumni {
  id: string;
  full_name: string | null;
  monthly_donation_target: number;
}

interface DonationData {
  [alumniId: string]: {
    [period: string]: number;
  };
}

const MONTHS = [
  { key: "01", label: "Jan" },
  { key: "02", label: "Feb" },
  { key: "03", label: "Mar" },
  { key: "04", label: "Apr" },
  { key: "05", label: "Mei" },
  { key: "06", label: "Jun" },
  { key: "07", label: "Jul" },
  { key: "08", label: "Agu" },
  { key: "09", label: "Sep" },
  { key: "10", label: "Okt" },
  { key: "11", label: "Nov" },
  { key: "12", label: "Des" },
];

export default function MonthlyDonationGrid() {
  const [alumni, setAlumni] = useState<Alumni[]>([]);
  const [donationData, setDonationData] = useState<DonationData>({});
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [editingCell, setEditingCell] = useState<{ alumniId: string; month: string } | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editingTarget, setEditingTarget] = useState<string | null>(null);
  const [targetValue, setTargetValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter alumni based on search query
  const filteredAlumni = useMemo(() => {
    if (!searchQuery.trim()) return alumni;
    return alumni.filter(a => 
      a.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [alumni, searchQuery]);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => (currentYear - 2 + i).toString());

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch verified alumni with donation targets
      const { data: alumniData, error: alumniError } = await supabase
        .from("profiles")
        .select("id, full_name, monthly_donation_target")
        .eq("is_verified", true)
        .order("full_name");

      if (alumniError) throw alumniError;

      // Fetch donations for the selected year
      const { data: transactionsData, error: txError } = await supabase
        .from("transactions")
        .select("alumni_id, donation_period, nominal")
        .eq("kategori", "Infaq Rutin Bulanan")
        .eq("tipe", "Pemasukan")
        .like("donation_period", `${selectedYear}-%`);

      if (txError) throw txError;

      // Build donation data map
      const donations: DonationData = {};
      transactionsData?.forEach((tx) => {
        if (tx.alumni_id && tx.donation_period) {
          if (!donations[tx.alumni_id]) {
            donations[tx.alumni_id] = {};
          }
          // Sum up in case there are multiple donations for the same period
          donations[tx.alumni_id][tx.donation_period] = 
            (donations[tx.alumni_id][tx.donation_period] || 0) + Number(tx.nominal);
        }
      });

      setAlumni(alumniData || []);
      setDonationData(donations);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Gagal memuat data donasi");
    } finally {
      setLoading(false);
    }
  }, [selectedYear]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCellClick = (alumniId: string, month: string) => {
    const period = `${selectedYear}-${month}`;
    const currentValue = donationData[alumniId]?.[period] || 0;
    setEditingCell({ alumniId, month });
    setEditValue(currentValue > 0 ? currentValue.toString() : "");
  };

  const handleSaveCell = async () => {
    if (!editingCell) return;

    const { alumniId, month } = editingCell;
    const period = `${selectedYear}-${month}`;
    const nominal = parseFloat(editValue) || 0;
    const existingValue = donationData[alumniId]?.[period] || 0;

    setSaving(true);
    try {
      if (existingValue > 0) {
        // Update or delete existing transaction
        if (nominal > 0) {
          const { error } = await supabase
            .from("transactions")
            .update({ nominal })
            .eq("alumni_id", alumniId)
            .eq("donation_period", period)
            .eq("kategori", "Infaq Rutin Bulanan");
          
          if (error) throw error;
        } else {
          // Delete if zero
          const { error } = await supabase
            .from("transactions")
            .delete()
            .eq("alumni_id", alumniId)
            .eq("donation_period", period)
            .eq("kategori", "Infaq Rutin Bulanan");
          
          if (error) throw error;
        }
      } else if (nominal > 0) {
        // Create new transaction
        const alumniName = alumni.find(a => a.id === alumniId)?.full_name || "Unknown";
        const monthLabel = MONTHS.find(m => m.key === month)?.label || month;
        
        const { error } = await supabase
          .from("transactions")
          .insert({
            tanggal_transaksi: new Date().toISOString().split("T")[0],
            tipe: "Pemasukan",
            kategori: "Infaq Rutin Bulanan",
            nominal,
            keterangan: `Infaq Rutin ${monthLabel} ${selectedYear} - ${alumniName}`,
            alumni_id: alumniId,
            fund_type: "general",
            donation_period: period,
          });

        if (error) throw error;
      }

      // Update local state
      setDonationData(prev => ({
        ...prev,
        [alumniId]: {
          ...(prev[alumniId] || {}),
          [period]: nominal,
        },
      }));

      toast.success("Donasi berhasil disimpan");
    } catch (error) {
      console.error("Error saving donation:", error);
      toast.error("Gagal menyimpan donasi");
    } finally {
      setSaving(false);
      setEditingCell(null);
      setEditValue("");
    }
  };

  const handleCancelEdit = () => {
    setEditingCell(null);
    setEditValue("");
  };

  const handleTargetEdit = (alumniId: string, currentTarget: number) => {
    setEditingTarget(alumniId);
    setTargetValue(currentTarget > 0 ? currentTarget.toString() : "");
  };

  const handleSaveTarget = async (alumniId: string) => {
    const target = parseFloat(targetValue) || 0;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ monthly_donation_target: target })
        .eq("id", alumniId);

      if (error) throw error;

      setAlumni(prev => 
        prev.map(a => a.id === alumniId ? { ...a, monthly_donation_target: target } : a)
      );
      toast.success("Target donasi berhasil disimpan");
    } catch (error) {
      console.error("Error saving target:", error);
      toast.error("Gagal menyimpan target");
    } finally {
      setSaving(false);
      setEditingTarget(null);
      setTargetValue("");
    }
  };

  const calculateAlumniTotal = (alumniId: string) => {
    const alumniDonations = donationData[alumniId] || {};
    return Object.entries(alumniDonations)
      .filter(([period]) => period.startsWith(selectedYear))
      .reduce((sum, [, val]) => sum + val, 0);
  };

  const calculateMonthTotal = (month: string) => {
    const period = `${selectedYear}-${month}`;
    return alumni.reduce((sum, a) => sum + (donationData[a.id]?.[period] || 0), 0);
  };

  const calculateGrandTotal = () => {
    return alumni.reduce((sum, a) => sum + calculateAlumniTotal(a.id), 0);
  };

  const formatCurrency = (amount: number) => {
    if (amount === 0) return "-";
    return new Intl.NumberFormat("id-ID").format(amount);
  };

  const exportToExcel = () => {
    const exportData = alumni.map(a => {
      const row: Record<string, string | number> = {
        "Nama": a.full_name || "Unknown",
        "Target": a.monthly_donation_target || 0,
      };
      
      MONTHS.forEach(m => {
        const period = `${selectedYear}-${m.key}`;
        row[m.label] = donationData[a.id]?.[period] || 0;
      });
      
      row["Total"] = calculateAlumniTotal(a.id);
      return row;
    });

    // Add totals row
    const totalsRow: Record<string, string | number> = {
      "Nama": "TOTAL",
      "Target": alumni.reduce((sum, a) => sum + (a.monthly_donation_target || 0), 0),
    };
    MONTHS.forEach(m => {
      totalsRow[m.label] = calculateMonthTotal(m.key);
    });
    totalsRow["Total"] = calculateGrandTotal();
    exportData.push(totalsRow);

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Donasi Rutin");
    XLSX.writeFile(wb, `Donasi_Rutin_${selectedYear}.xlsx`);
    toast.success("File Excel berhasil diunduh");
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-background">
              {years.map(year => (
                <SelectItem key={year} value={year}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Badge variant="secondary" className="text-sm">
            {alumni.length} Alumni Terverifikasi
          </Badge>
        </div>
        <Button variant="outline" onClick={exportToExcel}>
          <Download className="h-4 w-4 mr-2" />
          Export Excel
        </Button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Cari nama alumni..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
        {searchQuery && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
            {filteredAlumni.length} hasil
          </span>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Target/Bulan</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              Rp {formatCurrency(alumni.reduce((sum, a) => sum + (a.monthly_donation_target || 0), 0))}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Terkumpul {selectedYear}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              Rp {formatCurrency(calculateGrandTotal())}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Rata-rata/Bulan</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              Rp {formatCurrency(Math.round(calculateGrandTotal() / 12))}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Alumni Aktif</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {alumni.filter(a => calculateAlumniTotal(a.id) > 0).length} / {alumni.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Info */}
      <p className="text-sm text-muted-foreground">
        Klik sel untuk menginput atau mengedit nominal donasi. Klik ikon pensil di kolom Target untuk mengubah target bulanan.
      </p>

      {/* Spreadsheet Grid */}
      <div className="border rounded-lg overflow-auto max-h-[600px]">
        <table className="w-full text-sm border-collapse">
          <thead className="bg-muted/50 sticky top-0 z-20">
            <tr>
              <th className="text-left p-3 font-medium border-b min-w-[200px] sticky left-0 bg-muted z-30 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                Nama
              </th>
              <th className="text-right p-3 font-medium border-b min-w-[100px] bg-muted/50">
                <div className="flex items-center justify-end gap-1">
                  <Target className="h-4 w-4" />
                  Target
                </div>
              </th>
              {MONTHS.map(m => (
                <th key={m.key} className="text-center p-3 font-medium border-b min-w-[80px] bg-muted/50">
                  {m.label}
                </th>
              ))}
              <th className="text-right p-3 font-medium border-b min-w-[100px] bg-muted/80">Total</th>
            </tr>
          </thead>
          <tbody>
            {filteredAlumni.map((a, idx) => {
              const total = calculateAlumniTotal(a.id);
              const targetMet = total >= (a.monthly_donation_target * 12);
              const rowBg = idx % 2 === 0 ? "bg-muted/10" : "bg-background";
              
              return (
                <tr key={a.id} className={cn("hover:bg-muted/30", rowBg)}>
                  <td className={cn(
                    "p-3 border-b font-medium sticky left-0 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]",
                    idx % 2 === 0 ? "bg-muted/10" : "bg-background"
                  )}>
                    {a.full_name || "Unknown"}
                  </td>
                  <td className="p-2 border-b text-right">
                    {editingTarget === a.id ? (
                      <div className="flex items-center gap-1 justify-end">
                        <Input
                          type="number"
                          value={targetValue}
                          onChange={(e) => setTargetValue(e.target.value)}
                          className="w-24 h-8 text-right text-sm"
                          autoFocus
                          disabled={saving}
                        />
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-7 w-7" 
                          onClick={() => handleSaveTarget(a.id)}
                          disabled={saving}
                        >
                          <Check className="h-4 w-4 text-green-600" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-7 w-7" 
                          onClick={() => setEditingTarget(null)}
                        >
                          <X className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 justify-end group">
                        <span className="text-muted-foreground">
                          {formatCurrency(a.monthly_donation_target || 0)}
                        </span>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleTargetEdit(a.id, a.monthly_donation_target || 0)}
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </td>
                  {MONTHS.map(m => {
                    const period = `${selectedYear}-${m.key}`;
                    const value = donationData[a.id]?.[period] || 0;
                    const isEditing = editingCell?.alumniId === a.id && editingCell?.month === m.key;
                    const target = a.monthly_donation_target || 0;
                    const isPaid = value > 0;
                    const meetsTarget = value >= target && target > 0;

                    return (
                      <td 
                        key={m.key} 
                        className={cn(
                          "p-1 border-b text-center cursor-pointer transition-colors",
                          isPaid && meetsTarget && "bg-green-100 dark:bg-green-950/30",
                          isPaid && !meetsTarget && target > 0 && "bg-yellow-100 dark:bg-yellow-950/30",
                          !isPaid && "hover:bg-muted/50"
                        )}
                        onClick={() => !isEditing && handleCellClick(a.id, m.key)}
                      >
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="w-20 h-8 text-center text-sm"
                              autoFocus
                              disabled={saving}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveCell();
                                if (e.key === "Escape") handleCancelEdit();
                              }}
                            />
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-7 w-7 shrink-0" 
                              onClick={handleSaveCell}
                              disabled={saving}
                            >
                              <Check className="h-4 w-4 text-green-600" />
                            </Button>
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-7 w-7 shrink-0" 
                              onClick={handleCancelEdit}
                            >
                              <X className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        ) : (
                          <span className={cn(
                            "text-sm",
                            isPaid && "font-medium text-green-700 dark:text-green-400"
                          )}>
                            {formatCurrency(value)}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  <td className={cn(
                    "p-3 border-b text-right font-bold bg-muted/30",
                    targetMet && "text-green-600"
                  )}>
                    {formatCurrency(total)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-muted/50 font-bold">
            <tr>
              <td className="p-3 sticky left-0 bg-muted/50 z-10">TOTAL</td>
              <td className="p-3 text-right">
                {formatCurrency(alumni.reduce((sum, a) => sum + (a.monthly_donation_target || 0), 0))}
              </td>
              {MONTHS.map(m => (
                <td key={m.key} className="p-3 text-center">
                  {formatCurrency(calculateMonthTotal(m.key))}
                </td>
              ))}
              <td className="p-3 text-right text-green-600 bg-muted/50">
                {formatCurrency(calculateGrandTotal())}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-100 dark:bg-green-950/30 border" />
          <span>Sudah bayar (mencapai target)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-yellow-100 dark:bg-yellow-950/30 border" />
          <span>Sudah bayar (di bawah target)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-background border" />
          <span>Belum bayar</span>
        </div>
      </div>
    </div>
  );
}
