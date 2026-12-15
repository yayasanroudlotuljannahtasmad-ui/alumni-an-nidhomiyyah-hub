import { describe, expect, it } from "vitest";
import { extractGoogleDriveFileId, getDownloadLinks } from "../downloads";
import { slugify } from "../htmlPages";
import { isReservedSlug } from "../reservedSlugs";
import { buildFinanceExportRows } from "../financeExport";

describe("Google Drive link converter", () => {
  it("extracts file id from /file/d/.../view URLs", () => {
    const url = "https://drive.google.com/file/d/1AbC_dEf234GhIjKl/view?usp=sharing";
    expect(extractGoogleDriveFileId(url)).toBe("1AbC_dEf234GhIjKl");
    expect(getDownloadLinks(url)).toEqual({
      isGoogleDrive: true,
      previewUrl: "https://drive.google.com/file/d/1AbC_dEf234GhIjKl/preview",
      downloadUrl: "https://drive.google.com/uc?export=download&id=1AbC_dEf234GhIjKl",
    });
  });

  it("extracts file id from open?id= URLs", () => {
    const url = "https://drive.google.com/open?id=XYZ987654";
    expect(extractGoogleDriveFileId(url)).toBe("XYZ987654");
  });

  it("returns original URL for non-Drive links", () => {
    const url = "https://example.com/lpj.pdf";
    expect(extractGoogleDriveFileId(url)).toBeNull();
    expect(getDownloadLinks(url)).toEqual({
      isGoogleDrive: false,
      previewUrl: url,
      downloadUrl: url,
    });
  });
});

describe("HTML page slug helpers", () => {
  it("slugifies titles safely", () => {
    expect(slugify("LPJ Haul ke-5 (Tuban)!")).toBe("lpj-haul-ke-5-tuban");
    expect(slugify("  ---Hello World--- ")).toBe("hello-world");
  });

  it("blocks reserved system slugs", () => {
    expect(isReservedSlug("admin")).toBe(true);
    expect(isReservedSlug("Download")).toBe(true);
    expect(isReservedSlug("haul-ke-5-2026")).toBe(false);
  });
});

describe("Finance export row builder", () => {
  it("maps alumni, external donor, and expense rows accurately", () => {
    const rows = buildFinanceExportRows([
      {
        tanggal_transaksi: "2026-11-13",
        tipe: "Pemasukan",
        kategori: "Haul ke V 2026",
        nominal: 200000,
        keterangan: "Donasi Haul",
        fund_type: "haul",
        external_donors: { full_name: "Pak Basuni" },
      },
      {
        tanggal_transaksi: "2026-11-13",
        tipe: "Pengeluaran",
        kategori: "Haul ke V 2026",
        nominal: 150000,
        keterangan: "Konsumsi",
        fund_type: "haul",
      },
    ]);

    expect(rows[0]["Nama Donatur"]).toBe("Pak Basuni");
    expect(rows[0]["Tipe Donatur"]).toBe("Eksternal");
    expect(rows[0].Pemasukan).toBe(200000);
    expect(rows[0].Pengeluaran).toBe(0);
    expect(rows[1]["Nama Donatur"]).toBe("Umum");
    expect(rows[1].Pemasukan).toBe(0);
    expect(rows[1].Pengeluaran).toBe(150000);
  });
});
