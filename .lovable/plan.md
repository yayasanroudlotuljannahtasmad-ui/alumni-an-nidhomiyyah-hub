# Landing Page Copy KASAN — Redaksi Lengkap + Implementasi

## Latar Belakang
Halaman beranda saat ini hanya berisi gambar hero (tanpa teks), pengumuman, berita, produk, galeri, dan video. Tidak ada penjelasan apa itu KASAN. Tugas: merancang redaksi landing page yang lengkap dan komprehensif, bernuansa organisasi keagamaan/pesantren, lalu menerapkannya di halaman beranda.

## Struktur Beranda Setelah Perubahan
1. Hero (teks overlay di atas gambar)
2. Sambutan Pengasuh (komponen `WelcomeSection` sudah ada, tinggal dimunculkan)
3. Tentang KASAN (baru)
4. Nilai & Tujuan — 3 pilar (baru)
5. StatsSection (dipertahankan, diberi intro)
6. Program & Layanan — 4 kartu (baru)
7. Pengumuman, Berita, Produk Unggulan, Galeri, Video (dipertahankan)
8. CTA Ajakan Bergabung / Donasi (baru, sebelum Footer)

## Redaksi Copy

### 1. Hero (overlay di atas gambar)
- Eyebrow: "Selamat Datang di KASAN"
- H1: "Merawat Ukhuwah, Menebar Manfaat"
- Sub: "Wadah resmi Keluarga Alumni Santri Pondok Pesantren An-Nidhomiyyah Al-Hasani Tuban — mempererat silaturahmi, menumbuhkan ekonomi umat, dan berkhidmat untuk agama, bangsa, dan negara."
- CTA utama: "Gabung Jadi Anggota" → /auth
- CTA sekunder: "Salurkan Donasi" → dashboard/donasi
- Basalah kecil di atas H1: بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ

### 2. Sambutan Pengasuh
Komponen yang sudah ada, dimunculkan di beranda tanpa perubahan teks.

### 3. Tentang KASAN (heading "Apa itu KASAN?")
> **KASAN (Keluarga Alumni Santri An-Nidhomiyyah)** adalah organisasi resmi yang menaungi para alumni Pondok Pesantren An-Nidhomiyyah Al-Hasani, Tuban, Jawa Timur.
>
> Lahir dari kerinduan akan kebersamaan di bawah naungan pesantren, KASAN menjadi rumah bagi para santri yang telah menyebar ke berbagai penjuru — untuk tetap terhubung, saling menguatkan, dan kembali berkontribusi kepada almamater kecilnya.
>
> Melalui platform digital ini, setiap alumni dapat terdaftar dalam direktori resmi, mengikuti kabar dan kajian keislaman, berpartisipasi dalam kegiatan sosial, hingga mengembangkan usaha melalui marketplace alumni. Semua demi satu tujuan: menjaga silaturahmi dan mengamalkan nilai-nilai pesantren dalam kehidupan nyata.

### 4. Nilai & Tujuan — 3 pilar
- **Ukhuwah (Ikatan Persaudaraan)** — "Mempererat tali silaturahmi antarsantri, lintasi angkatan dan tempat tinggal, sebagaimana tali persaudaraan yang ditanamkan pesantren sejak dahulu."
- **Ilmu (Kajian & Informasi)** — "Menjadi rujukan kabar alumni, artikel keislaman, kajian fiqh, tafsir, dan hadits yang terus menghidupkan semangat menuntut ilmu."
- **Amal (Kontribusi & Pemberdayaan)** — "Menggerakkan kegiatan sosial, donasi rutin, dan pemberdayaan ekonomi umat melalui marketplace produk alumni."

### 5. StatsSection (intro)
- Heading: "Keluarga yang Terus Bertumbuh"
- Sub: "Angka-angka ini adalah bukti semangat para alumni untuk tetap hadir dan berkontribusi."

### 6. Program & Layanan (4 kartu, link ke halaman terkait)
- **Direktori Alumni** — "Cari dan terhubung dengan alumni terverifikasi dari seluruh angkatan." → /dashboard/directory
- **Berita & Kajian** — "Kabar kegiatan alumni serta artikel keislaman dari para asatidz dan alumni." → /berita
- **Marketplace Alumni** — "Dukung ekonomi umat dengan membeli produk karya alumni." → /marketplace
- **Kegiatan & Donasi** — "Ikut serta dalam kegiatan sosial dan rutinan infaq bulanan." → /kegiatan

### 7. CTA sebelum Footer (latar hijau emerald, aksen gold)
- H2: "Mari Bergabung dalam KASAN"
- Body: "Baik Anda alumni lama maupun baru, kami menantikan kehadiran Anda. Daftarkan diri, pererat ukhuwah, dan mari berbagi manfaat bersama."
- CTA: "Daftar Sekarang" → /auth — plus kalimat kecil: "Ingin berkontribusi? Salurkan infaq Anda melalui menu Donasi."
- Ayat penutup: "إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ — Sesungguhnya orang beriman itu bersaudara."

## Rincian Teknis
- Edit `src/pages/Index.tsx`: susun ulang urutan section, tambah `WelcomeSection`, dan 3 komponen baru di `src/components/`: `HeroCopy` (overlay teks hero), `AboutSection`, `ValuePillars`, `ProgramSection`, `CtaSection`.
- Hero: overlay gradient di atas gambar agar teks terbaca; teks kiri/center responsif mobile.
- Warna dan tipografi memakai token tema existing (emerald/gold), tanpa hardcode warna.
- `WelcomeSection.tsx` tidak diubah isinya.
- Verifikasi visual mobile + desktop via Playwright.

## Yang Tidak Berubah
Data, database, navigasi, dan semua section konten dinamis (berita, galeri, produk, video) tetap sama — hanya diperkaya teks pengantar dan section statis baru.
