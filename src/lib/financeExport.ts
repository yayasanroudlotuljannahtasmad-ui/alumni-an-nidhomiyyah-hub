export interface ExportableTransaction {
  tanggal_transaksi: string;
  tipe: string;
  kategori: string;
  nominal: number;
  keterangan: string;
  fund_type: string;
  profiles?: { full_name: string | null } | null;
  external_donors?: { full_name: string | null } | null;
}

export function buildFinanceExportRows(transactions: ExportableTransaction[]) {
  return transactions.map((t) => {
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
      "Sumber Dana": t.fund_type === "general" ? "Kas Umum" : "Dana Haul",
      Pemasukan: t.tipe === "Pemasukan" ? t.nominal : 0,
      Pengeluaran: t.tipe === "Pengeluaran" ? t.nominal : 0,
    };
  });
}

export async function exportFinanceToExcel(
  transactions: ExportableTransaction[],
  activeFund: "general" | "haul"
) {
  const XLSX = await import("xlsx");
  const fundLabel = activeFund === "general" ? "Kas_Umum" : "Dana_Haul";
  const exportData = buildFinanceExportRows(transactions);
  const ws = XLSX.utils.json_to_sheet(exportData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Transaksi");
  XLSX.writeFile(
    wb,
    `Laporan_Keuangan_${fundLabel}_${new Date().toISOString().split("T")[0]}.xlsx`
  );
}
