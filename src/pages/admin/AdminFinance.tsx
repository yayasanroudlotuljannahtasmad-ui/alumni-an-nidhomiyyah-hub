import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus, Download, X, Check, ChevronsUpDown, Trash2, Users, Pencil, Calendar } from "lucide-react";
import MonthlyDonationGrid from "@/components/admin/MonthlyDonationGrid";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import * as XLSX from 'xlsx';

interface Transaction {
  id: string;
  tanggal_transaksi: string;
  tipe: string;
  kategori: string;
  nominal: number;
  keterangan: string;
  alumni_id: string | null;
  external_donor_id: string | null;
  fund_type: string;
  profiles?: {
    full_name: string | null;
  } | null;
  external_donors?: {
    full_name: string | null;
  } | null;
}

interface AlumniOption {
  id: string;
  full_name: string | null;
}

interface ExternalDonorOption {
  id: string;
  full_name: string | null;
}

// Alumni Combobox Component
interface AlumniComboboxProps {
  alumniList: AlumniOption[];
  value: string;
  onSelect: (alumniId: string, alumniName: string) => void;
}

// Donor Combobox Component (combined Alumni + External)
interface DonorComboboxProps {
  alumniList: AlumniOption[];
  externalDonorList: ExternalDonorOption[];
  value: string; // format: "alumni_ID" or "external_ID" or ""
  onSelect: (donorId: string, donorName: string, isExternal: boolean) => void;
}

function DonorCombobox({ alumniList, externalDonorList, value, onSelect }: DonorComboboxProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Parse value to determine type
  const isExternalSelected = value.startsWith("external_");
  const selectedId = value.replace(/^(alumni_|external_)/, "");
  
  const selectedDonor = isExternalSelected 
    ? externalDonorList.find(e => e.id === selectedId)
    : alumniList.find(a => a.id === selectedId);

  const filteredAlumni = alumniList.filter(alumni =>
    alumni.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredExternal = externalDonorList.filter(donor =>
    donor.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          <span className="flex items-center gap-2">
            {selectedDonor?.full_name || "Pilih donatur..."}
            {isExternalSelected && selectedDonor && (
              <Badge variant="outline" className="text-xs border-orange-500 text-orange-600">Eksternal</Badge>
            )}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0 bg-background z-[100]" align="start">
        <Command>
          <CommandInput 
            placeholder="Cari nama donatur..." 
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          <CommandList>
            <CommandEmpty>Tidak ditemukan.</CommandEmpty>
            
            {/* Clear option */}
            {value && (
              <CommandGroup>
                <CommandItem
                  value=""
                  onSelect={() => {
                    onSelect("", "", false);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("mr-2 h-4 w-4", !value && "opacity-0")} />
                  Transaksi Umum (Kosongkan)
                </CommandItem>
              </CommandGroup>
            )}

            {/* Alumni Group */}
            {filteredAlumni.length > 0 && (
              <CommandGroup heading="Alumni">
                {filteredAlumni.map((alumni) => (
                  <CommandItem
                    key={`alumni_${alumni.id}`}
                    value={`alumni_${alumni.full_name || ""}`}
                    onSelect={() => {
                      onSelect(`alumni_${alumni.id}`, alumni.full_name || "", false);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === `alumni_${alumni.id}` ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {alumni.full_name || "Nama tidak tersedia"}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {/* External Donors Group */}
            {filteredExternal.length > 0 && (
              <CommandGroup heading="Donatur Eksternal">
                {filteredExternal.map((donor) => (
                  <CommandItem
                    key={`external_${donor.id}`}
                    value={`external_${donor.full_name || ""}`}
                    onSelect={() => {
                      onSelect(`external_${donor.id}`, donor.full_name || "", true);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === `external_${donor.id}` ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <span className="flex items-center gap-2">
                      {donor.full_name || "Nama tidak tersedia"}
                      <Badge variant="outline" className="text-xs border-orange-500 text-orange-600">Eksternal</Badge>
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

type FundType = 'general' | 'haul';
type ViewMode = 'transactions' | 'monthly-donations';

export default function AdminFinance() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [alumniList, setAlumniList] = useState<AlumniOption[]>([]);
  const [externalDonorList, setExternalDonorList] = useState<ExternalDonorOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  
  // Active fund tab
  const [activeFund, setActiveFund] = useState<FundType>('general');
  const [viewMode, setViewMode] = useState<ViewMode>('transactions');
  const [fundSummary, setFundSummary] = useState<Record<string, { income: number; expense: number; balance: number }>>({});
  
  // Form state
  const [formData, setFormData] = useState({
    tanggal_transaksi: new Date().toISOString().split("T")[0],
    tipe: "Pemasukan",
    kategori: "",
    nominal: "",
    keterangan: "",
    donor_id: "none", // format: "alumni_ID" or "external_ID" or "none"
    fund_type: "general" as FundType,
    donation_month: (new Date().getMonth() + 1).toString().padStart(2, '0'),
    donation_year: new Date().getFullYear().toString(),
  });

  // Filter state
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    alumniId: "all",
    alumniSearch: "",
    transactionType: "all", // "all" | "Pemasukan" | "Pengeluaran"
  });

  // Bulk insert state
  interface BulkRow {
    id: string;
    alumni_id: string;
    alumni_name: string;
    nominal: string;
    keterangan: string;
  }

  const [bulkFormData, setBulkFormData] = useState({
    tanggal_transaksi: new Date().toISOString().split("T")[0],
    tipe: "Pemasukan",
    kategori: "",
    fund_type: "general" as FundType,
  });

  const [bulkRows, setBulkRows] = useState<BulkRow[]>([
    { id: crypto.randomUUID(), alumni_id: "", alumni_name: "", nominal: "", keterangan: "" }
  ]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [transactions, filters, activeFund]);

  // Update form fund_type when tab changes
  useEffect(() => {
    setFormData(prev => ({ ...prev, fund_type: activeFund }));
    setBulkFormData(prev => ({ ...prev, fund_type: activeFund }));
  }, [activeFund]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch transactions with alumni and external donor names
      const { data: transactionsData } = await supabase
        .from("transactions")
        .select(`
          *,
          profiles:alumni_id (
            full_name
          ),
          external_donors:external_donor_id (
            full_name
          )
        `)
        .order("tanggal_transaksi", { ascending: false });

      setTransactions((transactionsData || []) as Transaction[]);

      // Fetch alumni list for dropdown
      const { data: alumniData } = await supabase
        .from("profiles")
        .select("id, full_name")
        .eq("is_verified", true)
        .order("full_name");

      setAlumniList(alumniData || []);

      // Fetch external donors for dropdown
      const { data: externalData } = await supabase
        .from("external_donors")
        .select("id, full_name")
        .eq("is_active", true)
        .order("full_name");

      setExternalDonorList(externalData || []);

      // Fetch authoritative server-side totals (avoids 1,000-row client cap)
      const { data: summaryRows } = await supabase.rpc("get_fund_summary");
      if (Array.isArray(summaryRows)) {
        const next: Record<string, { income: number; expense: number; balance: number }> = {};
        for (const row of summaryRows) {
          next[row.fund_type] = {
            income: Number(row.total_income || 0),
            expense: Number(row.total_expense || 0),
            balance: Number(row.balance || 0),
          };
        }
        setFundSummary(next);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...transactions];

    // Filter by fund type (primary filter)
    filtered = filtered.filter(t => t.fund_type === activeFund);

    // Filter by date range
    if (filters.startDate) {
      filtered = filtered.filter(t => t.tanggal_transaksi >= filters.startDate);
    }
    if (filters.endDate) {
      filtered = filtered.filter(t => t.tanggal_transaksi <= filters.endDate);
    }

    // Filter by transaction type (Pemasukan/Pengeluaran)
    if (filters.transactionType && filters.transactionType !== "all") {
      filtered = filtered.filter(t => t.tipe === filters.transactionType);
    }

    // Filter by alumni
    if (filters.alumniId && filters.alumniId !== "all") {
      filtered = filtered.filter(t => t.alumni_id === filters.alumniId);
    }

    setFilteredTransactions(filtered);
  };

  const calculateBalance = () => {
    if (fundSummary[activeFund]) {
      return fundSummary[activeFund];
    }
    let income = 0;
    let expense = 0;

    // Fallback when summary RPC has not populated this fund type yet
    const transactionsForBalance = transactions.filter(t => t.fund_type === activeFund);

    transactionsForBalance.forEach((t) => {
      if (t.tipe === "Pemasukan") {
        income += Number(t.nominal);
      } else {
        expense += Number(t.nominal);
      }
    });

    return { income, expense, balance: income - expense };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const fundLabel = formData.fund_type === 'general' ? 'Kas Umum' : 'Dana Haul';
      
      // Calculate donation_period if kategori is "Infaq Rutin Bulanan"
      const donationPeriod = formData.kategori === "Infaq Rutin Bulanan" 
        ? `${formData.donation_year}-${formData.donation_month}` 
        : null;

      // Parse donor_id to get alumni_id or external_donor_id
      let alumniId: string | null = null;
      let externalDonorId: string | null = null;
      
      if (formData.donor_id !== "none" && formData.donor_id) {
        if (formData.donor_id.startsWith("external_")) {
          externalDonorId = formData.donor_id.replace("external_", "");
        } else if (formData.donor_id.startsWith("alumni_")) {
          alumniId = formData.donor_id.replace("alumni_", "");
        }
      }

      if (editMode && editingTransaction) {
        const oldNominal = editingTransaction.nominal;
        const newNominal = parseFloat(formData.nominal);
        
        // Update existing transaction
        const { error } = await supabase
          .from("transactions")
          .update({
            tanggal_transaksi: formData.tanggal_transaksi,
            tipe: formData.tipe,
            kategori: formData.kategori,
            nominal: newNominal,
            keterangan: formData.keterangan,
            alumni_id: alumniId,
            external_donor_id: externalDonorId,
            fund_type: formData.fund_type,
            donation_period: donationPeriod,
          })
          .eq("id", editingTransaction.id);

        if (error) throw error;

        // Log audit entry
        const changes: string[] = [];
        if (oldNominal !== newNominal) {
          changes.push(`nominal dari ${formatCurrency(oldNominal)} ke ${formatCurrency(newNominal)}`);
        }
        if (editingTransaction.kategori !== formData.kategori) {
          changes.push(`kategori ke "${formData.kategori}"`);
        }
        if (editingTransaction.tipe !== formData.tipe) {
          changes.push(`tipe ke "${formData.tipe}"`);
        }
        
        await supabase.from("audit_logs").insert({
          admin_id: (await supabase.auth.getUser()).data.user?.id,
          action_type: 'UPDATE',
          target_module: 'Keuangan',
          details: `Mengubah transaksi ${fundLabel}: ${changes.length > 0 ? changes.join(', ') : formData.keterangan}`
        });

        toast.success("Transaksi berhasil diperbarui");
      } else {
        // Create new transaction
        const { error } = await supabase.from("transactions").insert({
          tanggal_transaksi: formData.tanggal_transaksi,
          tipe: formData.tipe,
          kategori: formData.kategori,
          nominal: parseFloat(formData.nominal),
          keterangan: formData.keterangan,
          alumni_id: alumniId,
          external_donor_id: externalDonorId,
          fund_type: formData.fund_type,
          donation_period: donationPeriod,
        });

        if (error) throw error;

        // Log audit entry
        await supabase.from("audit_logs").insert({
          admin_id: (await supabase.auth.getUser()).data.user?.id,
          action_type: 'CREATE',
          target_module: 'Keuangan',
          details: `Menambah transaksi ${fundLabel}: ${formData.tipe} - ${formData.kategori} - ${formatCurrency(parseFloat(formData.nominal))}`
        });

        toast.success("Transaksi berhasil ditambahkan");
      }

      setDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error("Error saving transaction:", error);
      toast.error("Gagal menyimpan transaksi");
    }
  };

  const resetForm = () => {
    setFormData({
      tanggal_transaksi: new Date().toISOString().split("T")[0],
      tipe: "Pemasukan",
      kategori: "",
      nominal: "",
      keterangan: "",
      donor_id: "none",
      fund_type: activeFund,
      donation_month: (new Date().getMonth() + 1).toString().padStart(2, '0'),
      donation_year: new Date().getFullYear().toString(),
    });
    setEditMode(false);
    setEditingTransaction(null);
  };

  const handleEdit = (transaction: Transaction & { donation_period?: string | null }) => {
    setEditMode(true);
    setEditingTransaction(transaction);
    
    // Parse donation_period if exists (format: "YYYY-MM")
    let donationMonth = (new Date().getMonth() + 1).toString().padStart(2, '0');
    let donationYear = new Date().getFullYear().toString();
    if (transaction.donation_period) {
      const [year, month] = transaction.donation_period.split('-');
      donationYear = year;
      donationMonth = month;
    }

    // Determine donor_id format
    let donorId = "none";
    if (transaction.alumni_id) {
      donorId = `alumni_${transaction.alumni_id}`;
    } else if (transaction.external_donor_id) {
      donorId = `external_${transaction.external_donor_id}`;
    }
    
    setFormData({
      tanggal_transaksi: transaction.tanggal_transaksi,
      tipe: transaction.tipe,
      kategori: transaction.kategori,
      nominal: transaction.nominal.toString(),
      keterangan: transaction.keterangan,
      donor_id: donorId,
      fund_type: (transaction.fund_type || 'general') as FundType,
      donation_month: donationMonth,
      donation_year: donationYear,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string, transaction: Transaction) => {
    if (!confirm("Apakah Anda yakin ingin menghapus transaksi ini?")) {
      return;
    }

    try {
      const fundLabel = transaction.fund_type === 'general' ? 'Kas Umum' : 'Dana Haul';
      
      const { error } = await supabase.from("transactions").delete().eq("id", id);

      if (error) throw error;

      // Log audit entry
      await supabase.from("audit_logs").insert({
        admin_id: (await supabase.auth.getUser()).data.user?.id,
        action_type: 'DELETE',
        target_module: 'Keuangan',
        details: `Menghapus transaksi ${fundLabel}: ${transaction.tipe} - ${transaction.kategori} - ${formatCurrency(transaction.nominal)}`
      });

      toast.success("Transaksi berhasil dihapus");
      fetchData();
    } catch (error) {
      console.error("Error deleting transaction:", error);
      toast.error("Gagal menghapus transaksi");
    }
  };

  const exportToExcel = () => {
    const fundLabel = activeFund === 'general' ? 'Kas_Umum' : 'Dana_Haul';
    const exportData = filteredTransactions.map(t => {
      let donorName = "Umum";
      let donorType = "";
      if (t.profiles?.full_name) {
        donorName = t.profiles.full_name;
        donorType = "Alumni";
      } else if (t.external_donors?.full_name) {
        donorName = t.external_donors.full_name;
        donorType = "Eksternal";
      }
      
      return {
        Tanggal: new Date(t.tanggal_transaksi).toLocaleDateString("id-ID"),
        Tipe: t.tipe,
        Kategori: t.kategori,
        "Nama Donatur": donorName,
        "Tipe Donatur": donorType,
        Keterangan: t.keterangan,
        "Sumber Dana": t.fund_type === 'general' ? 'Kas Umum' : 'Dana Haul',
        Pemasukan: t.tipe === "Pemasukan" ? t.nominal : 0,
        Pengeluaran: t.tipe === "Pengeluaran" ? t.nominal : 0,
      };
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Transaksi");
    XLSX.writeFile(wb, `Laporan_Keuangan_${fundLabel}_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success("File Excel berhasil diunduh");
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const clearFilters = () => {
    setFilters({
      startDate: "",
      endDate: "",
      alumniId: "all",
      alumniSearch: "",
      transactionType: "all",
    });
  };

  const addBulkRow = () => {
    setBulkRows([...bulkRows, { 
      id: crypto.randomUUID(), 
      alumni_id: "", 
      alumni_name: "", 
      nominal: "", 
      keterangan: "" 
    }]);
  };

  const removeBulkRow = (id: string) => {
    if (bulkRows.length > 1) {
      setBulkRows(bulkRows.filter(row => row.id !== id));
    }
  };

  const updateBulkRow = (id: string, field: keyof BulkRow, value: string) => {
    setBulkRows(bulkRows.map(row => 
      row.id === id ? { ...row, [field]: value } : row
    ));
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!bulkFormData.kategori.trim()) {
      toast.error("Kategori harus diisi");
      return;
    }

    const validRows = bulkRows.filter(row => row.alumni_id && row.nominal);
    
    if (validRows.length === 0) {
      toast.error("Minimal 1 baris harus diisi lengkap");
      return;
    }

    try {
      const insertData = validRows.map(row => ({
        tanggal_transaksi: bulkFormData.tanggal_transaksi,
        tipe: bulkFormData.tipe,
        kategori: bulkFormData.kategori,
        nominal: parseFloat(row.nominal),
        keterangan: row.keterangan || `${bulkFormData.kategori} - ${row.alumni_name}`,
        alumni_id: row.alumni_id,
        fund_type: bulkFormData.fund_type,
      }));

      const { error } = await supabase.from("transactions").insert(insertData);

      if (error) throw error;

      toast.success(`${validRows.length} transaksi berhasil ditambahkan`);
      setBulkDialogOpen(false);
      resetBulkForm();
      fetchData();
    } catch (error) {
      console.error("Error creating bulk transactions:", error);
      toast.error("Gagal menambahkan transaksi");
    }
  };

  const resetBulkForm = () => {
    setBulkFormData({
      tanggal_transaksi: new Date().toISOString().split("T")[0],
      tipe: "Pemasukan",
      kategori: "",
      fund_type: activeFund,
    });
    setBulkRows([{ 
      id: crypto.randomUUID(), 
      alumni_id: "", 
      alumni_name: "", 
      nominal: "", 
      keterangan: "" 
    }]);
  };

  const { income, expense, balance } = calculateBalance();

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid md:grid-cols-3 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Manajemen Keuangan</h1>
          <p className="text-muted-foreground">Kelola transaksi pemasukan dan pengeluaran</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToExcel} disabled={filteredTransactions.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            Download Excel
          </Button>
          <Dialog open={bulkDialogOpen} onOpenChange={setBulkDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Users className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Input Massal</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Input Transaksi Massal</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleBulkSubmit} className="space-y-6">
                {/* Header fields - common for all */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Data Umum (Untuk Semua Transaksi)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="bulk-tanggal">Tanggal Transaksi</Label>
                        <Input
                          id="bulk-tanggal"
                          type="date"
                          value={bulkFormData.tanggal_transaksi}
                          onChange={(e) => setBulkFormData({ ...bulkFormData, tanggal_transaksi: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="bulk-tipe">Tipe</Label>
                        <Select
                          value={bulkFormData.tipe}
                          onValueChange={(value) => setBulkFormData({ ...bulkFormData, tipe: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-background z-50">
                            <SelectItem value="Pemasukan">Pemasukan</SelectItem>
                            <SelectItem value="Pengeluaran">Pengeluaran</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="bulk-kategori">Kategori</Label>
                        <Input
                          id="bulk-kategori"
                          value={bulkFormData.kategori}
                          onChange={(e) => setBulkFormData({ ...bulkFormData, kategori: e.target.value })}
                          placeholder="Contoh: Iuran Haul 2025"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="bulk-fund-type">Sumber Dana</Label>
                        <Select
                          value={bulkFormData.fund_type}
                          onValueChange={(value: FundType) => setBulkFormData({ ...bulkFormData, fund_type: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-background z-50">
                            <SelectItem value="general">Kas Umum</SelectItem>
                            <SelectItem value="haul">Dana Haul</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Individual rows */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-base">Daftar Alumni & Nominal</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addBulkRow}>
                      <Plus className="h-4 w-4 mr-1" />
                      Tambah Baris
                    </Button>
                  </div>

                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {bulkRows.map((row, index) => (
                      <Card key={row.id} className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                          <div className="md:col-span-1 flex items-center justify-center">
                            <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                          </div>
                          
                          <div className="md:col-span-5">
                            <Label className="text-xs">Donatur</Label>
                            <DonorCombobox
                              alumniList={alumniList}
                              externalDonorList={externalDonorList}
                              value={row.alumni_id}
                              onSelect={(donorId, donorName) => {
                                updateBulkRow(row.id, "alumni_id", donorId);
                                updateBulkRow(row.id, "alumni_name", donorName);
                              }}
                            />
                          </div>

                          <div className="md:col-span-3">
                            <Label className="text-xs">Nominal (Rp)</Label>
                            <Input
                              type="number"
                              min="0"
                              value={row.nominal}
                              onChange={(e) => updateBulkRow(row.id, "nominal", e.target.value)}
                              placeholder="0"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <Label className="text-xs">Keterangan</Label>
                            <Input
                              value={row.keterangan}
                              onChange={(e) => updateBulkRow(row.id, "keterangan", e.target.value)}
                              placeholder="Opsional"
                            />
                          </div>

                          <div className="md:col-span-1 flex items-end">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeBulkRow(row.id)}
                              disabled={bulkRows.length === 1}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setBulkDialogOpen(false)} className="flex-1">
                    Batal
                  </Button>
                  <Button type="submit" className="flex-1">
                    Simpan Semua ({bulkRows.filter(r => r.alumni_id && r.nominal).length} Transaksi)
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) {
              resetForm();
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Tambah Transaksi
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editMode ? "Edit Transaksi" : "Tambah Transaksi"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="tanggal_transaksi">Tanggal Transaksi</Label>
                  <Input
                    id="tanggal_transaksi"
                    type="date"
                    value={formData.tanggal_transaksi}
                    onChange={(e) => setFormData({ ...formData, tanggal_transaksi: e.target.value })}
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="tipe">Tipe</Label>
                  <Select
                    value={formData.tipe}
                    onValueChange={(value) => {
                      // Reset donor_id ketika tipe berubah ke Pengeluaran
                      if (value === "Pengeluaran") {
                        setFormData({ ...formData, tipe: value, donor_id: "none" });
                      } else {
                        setFormData({ ...formData, tipe: value });
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      <SelectItem value="Pemasukan">Pemasukan</SelectItem>
                      <SelectItem value="Pengeluaran">Pengeluaran</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="fund_type">Sumber Dana</Label>
                  <Select
                    value={formData.fund_type}
                    onValueChange={(value: FundType) => setFormData({ ...formData, fund_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      <SelectItem value="general">Kas Umum</SelectItem>
                      <SelectItem value="haul">Dana Haul</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="kategori">Kategori</Label>
                  {formData.tipe === "Pemasukan" && formData.fund_type === "general" ? (
                    <Select
                      value={formData.kategori}
                      onValueChange={(value) => setFormData({ ...formData, kategori: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih kategori..." />
                      </SelectTrigger>
                      <SelectContent className="bg-background z-50">
                        <SelectItem value="Infaq Rutin Bulanan">Infaq Rutin Bulanan</SelectItem>
                        <SelectItem value="Operasional Pondok">Operasional Pondok</SelectItem>
                        <SelectItem value="Operasional Madin">Operasional Madin</SelectItem>
                        <SelectItem value="Iuran Alumni">Iuran Alumni</SelectItem>
                        <SelectItem value="Lainnya">Lainnya (tulis manual)</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id="kategori"
                      value={formData.kategori}
                      onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                      placeholder="Contoh: Iuran Alumni, Operasional, Acara"
                      required
                    />
                  )}
                  {formData.kategori === "Lainnya" && formData.tipe === "Pemasukan" && formData.fund_type === "general" && (
                    <Input
                      className="mt-2"
                      value={formData.kategori === "Lainnya" ? "" : formData.kategori}
                      onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                      placeholder="Tulis kategori lainnya..."
                      required
                    />
                  )}
                </div>

                {/* Periode Donasi - muncul jika kategori "Infaq Rutin Bulanan" */}
                {formData.kategori === "Infaq Rutin Bulanan" && (
                  <div>
                    <Label>Periode Donasi</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Select
                        value={formData.donation_month}
                        onValueChange={(value) => setFormData({ ...formData, donation_month: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Bulan" />
                        </SelectTrigger>
                        <SelectContent className="bg-background z-50">
                          <SelectItem value="01">Januari</SelectItem>
                          <SelectItem value="02">Februari</SelectItem>
                          <SelectItem value="03">Maret</SelectItem>
                          <SelectItem value="04">April</SelectItem>
                          <SelectItem value="05">Mei</SelectItem>
                          <SelectItem value="06">Juni</SelectItem>
                          <SelectItem value="07">Juli</SelectItem>
                          <SelectItem value="08">Agustus</SelectItem>
                          <SelectItem value="09">September</SelectItem>
                          <SelectItem value="10">Oktober</SelectItem>
                          <SelectItem value="11">November</SelectItem>
                          <SelectItem value="12">Desember</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select
                        value={formData.donation_year}
                        onValueChange={(value) => setFormData({ ...formData, donation_year: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Tahun" />
                        </SelectTrigger>
                        <SelectContent className="bg-background z-50">
                          {[...Array(5)].map((_, i) => {
                            const year = new Date().getFullYear() - 2 + i;
                            return (
                              <SelectItem key={year} value={year.toString()}>
                                {year}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Pilih bulan dan tahun untuk periode donasi rutin
                    </p>
                  </div>
                )}

                <div>
                  <Label htmlFor="nominal">Nominal (Rp)</Label>
                  <Input
                    id="nominal"
                    type="number"
                    min="0"
                    value={formData.nominal}
                    onChange={(e) => setFormData({ ...formData, nominal: e.target.value })}
                    placeholder="0"
                    className={cn(
                      formData.tipe === "Pemasukan" && "text-green-600 font-semibold",
                      formData.tipe === "Pengeluaran" && "text-red-600 font-semibold"
                    )}
                    required
                  />
                </div>

                {/* Conditional: Field Donatur hanya muncul untuk Pemasukan */}
                {formData.tipe === "Pemasukan" && (
                  <div>
                    <Label htmlFor="donor_id">Pilih Donatur (Opsional)</Label>
                    <DonorCombobox
                      alumniList={alumniList}
                      externalDonorList={externalDonorList}
                      value={formData.donor_id === "none" ? "" : formData.donor_id}
                      onSelect={(donorId) => {
                        setFormData({ ...formData, donor_id: donorId || "none" });
                      }}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Pilih alumni atau donatur eksternal. Kosongkan jika transaksi bersifat umum.
                    </p>
                  </div>
                )}

                <div>
                  <Label htmlFor="keterangan">Keterangan</Label>
                  <Textarea
                    id="keterangan"
                    value={formData.keterangan}
                    onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                    placeholder="Deskripsi detail transaksi"
                    required
                    rows={3}
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => {
                    setDialogOpen(false);
                    resetForm();
                  }} className="flex-1">
                    Batal
                  </Button>
                  <Button type="submit" className="flex-1">
                    {editMode ? "Simpan Perubahan" : "Simpan"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <Tabs 
        value={viewMode === 'monthly-donations' ? 'monthly-donations' : activeFund} 
        onValueChange={(value) => {
          if (value === 'monthly-donations') {
            setViewMode('monthly-donations');
          } else {
            setViewMode('transactions');
            setActiveFund(value as FundType);
          }
        }} 
        className="w-full"
      >
        <TabsList className="grid w-full max-w-lg grid-cols-3">
          <TabsTrigger 
            value="general"
            className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
          >
            💰 Kas Umum
          </TabsTrigger>
          <TabsTrigger 
            value="haul"
            className="data-[state=active]:bg-amber-500 data-[state=active]:text-white"
          >
            🕌 Dana Haul
          </TabsTrigger>
          <TabsTrigger 
            value="monthly-donations"
            className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
          >
            <Calendar className="h-4 w-4 mr-1" />
            Donasi Rutin
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Monthly Donation Grid - Separate View */}
      {viewMode === 'monthly-donations' ? (
        <MonthlyDonationGrid />
      ) : (
        <>

      {/* Fund Indicator Banner */}
      <div className={cn(
        "rounded-lg p-4 border-2",
        activeFund === 'general' 
          ? "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800" 
          : "bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800"
      )}>
        <p className={cn(
          "font-semibold text-lg",
          activeFund === 'general' ? "text-green-700 dark:text-green-400" : "text-amber-700 dark:text-amber-400"
        )}>
          {activeFund === 'general' ? '💰 Buku Kas Umum' : '🕌 Buku Dana Haul'}
        </p>
        <p className="text-sm text-muted-foreground">
          {activeFund === 'general' 
            ? 'Transaksi operasional dan iuran rutin alumni' 
            : 'Transaksi khusus untuk acara Haul tahunan'}
        </p>
      </div>

      {/* Balance Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className={cn(
          "border-l-4",
          activeFund === 'general' ? "border-l-green-500" : "border-l-amber-500"
        )}>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Total Pemasukan</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(income)}</p>
          </CardContent>
        </Card>
        <Card className={cn(
          "border-l-4",
          activeFund === 'general' ? "border-l-green-500" : "border-l-amber-500"
        )}>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Total Pengeluaran</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(expense)}</p>
          </CardContent>
        </Card>
        <Card className={cn(
          "border-l-4",
          activeFund === 'general' ? "border-l-green-500" : "border-l-amber-500"
        )}>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              Saldo {activeFund === 'general' ? 'Kas Umum' : 'Dana Haul'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${balance >= 0 ? (activeFund === 'general' ? 'text-green-600' : 'text-amber-600') : 'text-red-600'}`}>
              {formatCurrency(balance)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Filter Data</CardTitle>
          {(filters.startDate || filters.endDate || (filters.alumniId && filters.alumniId !== "all") || (filters.transactionType && filters.transactionType !== "all")) && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear Filter
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="startDate">Tanggal Mulai</Label>
              <Input
                id="startDate"
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="endDate">Tanggal Akhir</Label>
              <Input
                id="endDate"
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="transactionType">Tipe Transaksi</Label>
              <Select
                value={filters.transactionType || "all"}
                onValueChange={(value) => setFilters({ ...filters, transactionType: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Semua Tipe" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="all">Semua Tipe</SelectItem>
                  <SelectItem value="Pemasukan">Pemasukan</SelectItem>
                  <SelectItem value="Pengeluaran">Pengeluaran</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="alumniFilter">Filter Alumni</Label>
              <Select
                value={filters.alumniId || "all"}
                onValueChange={(value) => setFilters({ ...filters, alumniId: value === "all" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Semua Transaksi" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="all">Semua Transaksi</SelectItem>
                  {alumniList.map((alumni) => (
                    <SelectItem key={alumni.id} value={alumni.id}>
                      {alumni.full_name || "Nama tidak tersedia"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Transaksi ({filteredTransactions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              Tidak ada transaksi ditemukan untuk {activeFund === 'general' ? 'Kas Umum' : 'Dana Haul'}
            </p>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Keterangan</TableHead>
                      <TableHead>Nama Donatur</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead className="text-right">Pemasukan</TableHead>
                      <TableHead className="text-right">Pengeluaran</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell className="whitespace-nowrap">
                          {new Date(transaction.tanggal_transaksi).toLocaleDateString("id-ID")}
                        </TableCell>
                        <TableCell className="max-w-xs">
                          {transaction.keterangan}
                        </TableCell>
                        <TableCell>
                          {transaction.profiles?.full_name ? (
                            transaction.profiles.full_name
                          ) : transaction.external_donors?.full_name ? (
                            <span className="flex items-center gap-1">
                              {transaction.external_donors.full_name}
                              <Badge variant="outline" className="text-xs border-orange-500 text-orange-600">Eksternal</Badge>
                            </span>
                          ) : (
                            <Badge variant="secondary">Umum</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{transaction.kategori}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-green-600">
                          {transaction.tipe === "Pemasukan" ? formatCurrency(transaction.nominal) : "-"}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-red-600">
                          {transaction.tipe === "Pengeluaran" ? formatCurrency(transaction.nominal) : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEdit(transaction)}
                              className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDelete(transaction.id, transaction)}
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card View */}
              <div className="block md:hidden space-y-3">
                {filteredTransactions.map((transaction) => (
                  <Card key={transaction.id} className="border-l-4 relative" style={{
                    borderLeftColor: transaction.tipe === "Pemasukan" ? "#16a34a" : "#dc2626"
                  }}>
                    <CardContent className="pt-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <p className="text-xs text-muted-foreground">
                            {new Date(transaction.tanggal_transaksi).toLocaleDateString("id-ID")}
                          </p>
                          <Badge variant="outline" className="mt-1">{transaction.kategori}</Badge>
                        </div>
                        <p
                          className={`font-bold text-lg ${
                            transaction.tipe === "Pemasukan" ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {transaction.tipe === "Pemasukan" ? "+" : "-"}
                          {formatCurrency(transaction.nominal)}
                        </p>
                      </div>
                      <p className="text-sm">{transaction.keterangan}</p>
                      {transaction.profiles?.full_name && (
                        <p className="text-xs text-muted-foreground">
                          Alumni: {transaction.profiles.full_name}
                        </p>
                      )}
                      {transaction.external_donors?.full_name && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          Donatur: {transaction.external_donors.full_name}
                          <Badge variant="outline" className="text-xs border-orange-500 text-orange-600">Eksternal</Badge>
                        </p>
                      )}
                      <div className="flex justify-end gap-2 pt-2 border-t">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(transaction)}
                          className="text-blue-600"
                        >
                          <Pencil className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(transaction.id, transaction)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Hapus
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
        </>
      )}
    </div>
  );
}