export type DownloadVisibility = "public" | "alumni";

export interface DownloadItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  period_year: string | null;
  file_url: string;
  file_size: string | null;
  visibility: DownloadVisibility;
  is_published: boolean;
  download_count: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export const DOWNLOAD_CATEGORIES = [
  "LPJ Kegiatan",
  "Laporan Keuangan",
  "Materi Kajian",
  "Pedoman & AD/ART",
  "Lainnya",
] as const;

/**
 * Extract Google Drive file ID from common share/view/open URLs.
 */
export function extractGoogleDriveFileId(url: string): string | null {
  const trimmed = url.trim();
  const fileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];

  const idParamMatch = trimmed.match(/drive\.google\.com\/(?:open|uc)\?[^#]*id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch) return idParamMatch[1];

  return null;
}

export function getDownloadLinks(url: string): {
  isGoogleDrive: boolean;
  previewUrl: string;
  downloadUrl: string;
} {
  const driveId = extractGoogleDriveFileId(url);
  if (driveId) {
    return {
      isGoogleDrive: true,
      previewUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${driveId}`,
    };
  }
  return {
    isGoogleDrive: false,
    previewUrl: url,
    downloadUrl: url,
  };
}
