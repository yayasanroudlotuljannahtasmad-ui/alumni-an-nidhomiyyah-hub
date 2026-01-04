import { useState, useEffect, useCallback, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Download, Save, Target, Edit2, Check, X, Search, UserPlus, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import * as XLSX from 'xlsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface Donor {
  id: string;
  full_name: string | null;
  monthly_donation_target: number;
  is_external: boolean; // true for external donors, false for alumni
}

interface DonationData {
  [donorId: string]: {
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
  const [donors, setDonors] = useState<Donor[]>([]);
  const [donationData, setDonationData] = useState<DonationData>({});
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [editingCell, setEditingCell] = useState<{ donorId: string; month: string; isExternal: boolean } | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editingTarget, setEditingTarget] = useState<{ id: string; isExternal: boolean } | null>(null);
  const [targetValue, setTargetValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // External donor management
  const [externalDonorDialogOpen, setExternalDonorDialogOpen] = useState(false);
  const [newExternalDonor, setNewExternalDonor] = useState({
    full_name: "",
    phone: "",
    monthly_donation_target: "",
  });

  // Filter donors based on search query
  const filteredDonors = useMemo(() => {
    if (!searchQuery.trim()) return donors;
    return donors.filter(d => 
      d.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [donors, searchQuery]);

  // Separate counts
  const alumniCount = useMemo(() => donors.filter(d => !d.is_external).length, [donors]);
  const externalCount = useMemo(() => donors.filter(d => d.is_external).length, [donors]);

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

      // Fetch active external donors
      const { data: externalData, error: externalError } = await supabase
        .from("external_donors")
        .select("id, full_name, monthly_donation_target")
        .eq("is_active", true)
        .order("full_name");

      if (externalError) throw externalError;

      // Fetch donations for the selected year (alumni)
      const { data: alumniTransactions, error: txError } = await supabase
        .from("transactions")
        .select("alumni_id, donation_period, nominal")
        .eq("kategori", "Infaq Rutin Bulanan")
        .eq("tipe", "Pemasukan")
        .like("donation_period", `${selectedYear}-%`)
        .not("alumni_id", "is", null);

      if (txError) throw txError;

      // Fetch donations for the selected year (external donors)
      const { data: externalTransactions, error: extTxError } = await supabase
        .from("transactions")
        .select("external_donor_id, donation_period, nominal")
        .eq("kategori", "Infaq Rutin Bulanan")
        .eq("tipe", "Pemasukan")
        .like("donation_period", `${selectedYear}-%`)
        .not("external_donor_id", "is", null);

      if (extTxError) throw extTxError;

      // Build donation data map
      const donations: DonationData = {};
      
      // Alumni donations
      alumniTransactions?.forEach((tx) => {
        if (tx.alumni_id && tx.donation_period) {
          const key = `alumni_${tx.alumni_id}`;
          if (!donations[key]) {
            donations[key] = {};
          }
          donations[key][tx.donation_period] = 
            (donations[key][tx.donation_period] || 0) + Number(tx.nominal);
        }
      });

      // External donor donations
      externalTransactions?.forEach((tx) => {
        if (tx.external_donor_id && tx.donation_period) {
          const key = `external_${tx.external_donor_id}`;
          if (!donations[key]) {
            donations[key] = {};
          }
          donations[key][tx.donation_period] = 
            (donations[key][tx.donation_period] || 0) + Number(tx.nominal);
        }
      });

      // Combine alumni and external donors
      const allDonors: Donor[] = [
        ...(alumniData || []).map(a => ({
          id: a.id,
          full_name: a.full_name,
          monthly_donation_target: a.monthly_donation_target || 0,
          is_external: false,
        })),
        ...(externalData || []).map(e => ({
          id: e.id,
          full_name: e.full_name,
          monthly_donation_target: e.monthly_donation_target || 0,
          is_external: true,
        })),
      ];

      setDonors(allDonors);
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

  const getDonorKey = (donor: Donor) => {
    return donor.is_external ? `external_${donor.id}` : `alumni_${donor.id}`;
  };

  const handleCellClick = (donor: Donor, month: string) => {
    const period = `${selectedYear}-${month}`;
    const key = getDonorKey(donor);
    const currentValue = donationData[key]?.[period] || 0;
    setEditingCell({ donorId: donor.id, month, isExternal: donor.is_external });
    setEditValue(currentValue > 0 ? currentValue.toString() : "");
  };

  const handleSaveCell = async () => {
    if (!editingCell) return;

    const { donorId, month, isExternal } = editingCell;
    const period = `${selectedYear}-${month}`;
    const nominal = parseFloat(editValue) || 0;
    const key = isExternal ? `external_${donorId}` : `alumni_${donorId}`;
    const existingValue = donationData[key]?.[period] || 0;

    setSaving(true);
    try {
      const idField = isExternal ? "external_donor_id" : "alumni_id";
      
      if (existingValue > 0) {
        // Update or delete existing transaction
        if (nominal > 0) {
          const { error } = await supabase
            .from("transactions")
            .update({ nominal })
            .eq(idField, donorId)
            .eq("donation_period", period)
            .eq("kategori", "Infaq Rutin Bulanan");
          
          if (error) throw error;
        } else {
          // Delete if zero
          const { error } = await supabase
            .from("transactions")
            .delete()
            .eq(idField, donorId)
            .eq("donation_period", period)
            .eq("kategori", "Infaq Rutin Bulanan");
          
          if (error) throw error;
        }
      } else if (nominal > 0) {
        // Create new transaction
        const donor = donors.find(d => d.id === donorId && d.is_external === isExternal);
        const donorName = donor?.full_name || "Unknown";
        const monthLabel = MONTHS.find(m => m.key === month)?.label || month;
        
        const insertData: Record<string, unknown> = {
          tanggal_transaksi: new Date().toISOString().split("T")[0],
          tipe: "Pemasukan",
          kategori: "Infaq Rutin Bulanan",
          nominal,
          keterangan: `Infaq Rutin ${monthLabel} ${selectedYear} - ${donorName}${isExternal ? " (Eksternal)" : ""}`,
          fund_type: "general",
          donation_period: period,
        };
        
        if (isExternal) {
          insertData.external_donor_id = donorId;
        } else {
          insertData.alumni_id = donorId;
        }
        
        const { error } = await supabase
          .from("transactions")
          .insert([insertData] as any);

        if (error) throw error;
      }

      // Update local state
      setDonationData(prev => ({
        ...prev,
        [key]: {
          ...(prev[key] || {}),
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

  const handleTargetEdit = (donor: Donor) => {
    setEditingTarget({ id: donor.id, isExternal: donor.is_external });
    setTargetValue(donor.monthly_donation_target > 0 ? donor.monthly_donation_target.toString() : "");
  };

  const handleSaveTarget = async () => {
    if (!editingTarget) return;
    
    const target = parseFloat(targetValue) || 0;
    const { id, isExternal } = editingTarget;
    
    setSaving(true);
    try {
      const table = isExternal ? "external_donors" : "profiles";
      const { error } = await supabase
        .from(table)
        .update({ monthly_donation_target: target })
        .eq("id", id);

      if (error) throw error;

      setDonors(prev => 
        prev.map(d => (d.id === id && d.is_external === isExternal) 
          ? { ...d, monthly_donation_target: target } 
          : d
        )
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

  const handleAddExternalDonor = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newExternalDonor.full_name.trim()) {
      toast.error("Nama donatur harus diisi");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("external_donors")
        .insert({
          full_name: newExternalDonor.full_name.trim(),
          phone: newExternalDonor.phone.trim() || null,
          monthly_donation_target: parseFloat(newExternalDonor.monthly_donation_target) || 0,
        });

      if (error) throw error;

      toast.success("Donatur eksternal berhasil ditambahkan");
      setExternalDonorDialogOpen(false);
      setNewExternalDonor({ full_name: "", phone: "", monthly_donation_target: "" });
      fetchData();
    } catch (error) {
      console.error("Error adding external donor:", error);
      toast.error("Gagal menambahkan donatur eksternal");
    } finally {
      setSaving(false);
    }
  };

  const calculateDonorTotal = (donor: Donor) => {
    const key = getDonorKey(donor);
    const donorDonations = donationData[key] || {};
    return Object.entries(donorDonations)
      .filter(([period]) => period.startsWith(selectedYear))
      .reduce((sum, [, val]) => sum + val, 0);
  };

  const calculateMonthTotal = (month: string) => {
    const period = `${selectedYear}-${month}`;
    return donors.reduce((sum, d) => {
      const key = getDonorKey(d);
      return sum + (donationData[key]?.[period] || 0);
    }, 0);
  };

  const calculateGrandTotal = () => {
    return donors.reduce((sum, d) => sum + calculateDonorTotal(d), 0);
  };

  const formatCurrency = (amount: number) => {
    if (amount === 0) return "-";
    return new Intl.NumberFormat("id-ID").format(amount);
  };

  const exportToExcel = () => {
    const exportData = donors.map(d => {
      const key = getDonorKey(d);
      const row: Record<string, string | number> = {
        "Nama": d.full_name || "Unknown",
        "Tipe": d.is_external ? "Eksternal" : "Alumni",
        "Target": d.monthly_donation_target || 0,
      };
      
      MONTHS.forEach(m => {
        const period = `${selectedYear}-${m.key}`;
        row[m.label] = donationData[key]?.[period] || 0;
      });
      
      row["Total"] = calculateDonorTotal(d);
      return row;
    });

    // Add totals row
    const totalsRow: Record<string, string | number> = {
      "Nama": "TOTAL",
      "Tipe": "",
      "Target": donors.reduce((sum, d) => sum + (d.monthly_donation_target || 0), 0),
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
        <div className="flex items-center gap-3 flex-wrap">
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
            <Users className="h-3 w-3 mr-1" />
            {alumniCount} Alumni
          </Badge>
          <Badge variant="outline" className="text-sm border-orange-500 text-orange-600">
            <UserPlus className="h-3 w-3 mr-1" />
            {externalCount} Eksternal
          </Badge>
        </div>
        <div className="flex gap-2">
          <Dialog open={externalDonorDialogOpen} onOpenChange={setExternalDonorDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <UserPlus className="h-4 w-4 mr-2" />
                Tambah Donatur Eksternal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Tambah Donatur Eksternal</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddExternalDonor} className="space-y-4">
                <div>
                  <Label htmlFor="ext-name">Nama Lengkap *</Label>
                  <Input
                    id="ext-name"
                    value={newExternalDonor.full_name}
                    onChange={(e) => setNewExternalDonor(prev => ({ ...prev, full_name: e.target.value }))}
                    placeholder="Nama donatur"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="ext-phone">No. Telepon</Label>
                  <Input
                    id="ext-phone"
                    value={newExternalDonor.phone}
                    onChange={(e) => setNewExternalDonor(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="08xxxxxxxxxx"
                  />
                </div>
                <div>
                  <Label htmlFor="ext-target">Target Donasi Bulanan (Rp)</Label>
                  <Input
                    id="ext-target"
                    type="number"
                    value={newExternalDonor.monthly_donation_target}
                    onChange={(e) => setNewExternalDonor(prev => ({ ...prev, monthly_donation_target: e.target.value }))}
                    placeholder="0"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setExternalDonorDialogOpen(false)}>
                    Batal
                  </Button>
                  <Button type="submit" disabled={saving}>
                    {saving ? "Menyimpan..." : "Simpan"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={exportToExcel}>
            <Download className="h-4 w-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Cari nama donatur..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
        {searchQuery && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
            {filteredDonors.length} hasil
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
              Rp {formatCurrency(donors.reduce((sum, d) => sum + (d.monthly_donation_target || 0), 0))}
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
              {donors.filter(d => calculateDonorTotal(d) > 0).length} / {donors.length}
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
            {filteredDonors.map((d, idx) => {
              const total = calculateDonorTotal(d);
              const targetMet = total >= (d.monthly_donation_target * 12);
              const rowBg = idx % 2 === 0 ? "bg-muted/10" : "bg-background";
              const donorKey = getDonorKey(d);
              const isEditingThisTarget = editingTarget?.id === d.id && editingTarget?.isExternal === d.is_external;
              
              return (
                <tr key={donorKey} className={cn("hover:bg-muted/30", rowBg)}>
                  <td className={cn(
                    "p-3 border-b font-medium sticky left-0 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]",
                    idx % 2 === 0 ? "bg-muted/10" : "bg-background"
                  )}>
                    <div className="flex items-center gap-2">
                      {d.full_name || "Unknown"}
                      {d.is_external && (
                        <Badge variant="outline" className="text-xs border-orange-500 text-orange-600">
                          Eksternal
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="p-2 border-b text-right">
                    {isEditingThisTarget ? (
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
                          onClick={handleSaveTarget}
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
                          {formatCurrency(d.monthly_donation_target || 0)}
                        </span>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleTargetEdit(d)}
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </td>
                  {MONTHS.map(m => {
                    const period = `${selectedYear}-${m.key}`;
                    const value = donationData[donorKey]?.[period] || 0;
                    const isEditing = editingCell?.donorId === d.id && editingCell?.month === m.key && editingCell?.isExternal === d.is_external;
                    const target = d.monthly_donation_target || 0;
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
                        onClick={() => !isEditing && handleCellClick(d, m.key)}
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
                {formatCurrency(donors.reduce((sum, d) => sum + (d.monthly_donation_target || 0), 0))}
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
