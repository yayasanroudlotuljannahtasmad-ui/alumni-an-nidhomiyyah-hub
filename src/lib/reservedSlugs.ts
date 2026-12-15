export const RESERVED_SLUGS = new Set([
  "",
  "berita",
  "galeri",
  "videos",
  "kegiatan",
  "download",
  "marketplace",
  "p",
  "auth",
  "dashboard",
  "admin",
  "api",
  "assets",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug.toLowerCase());
}
