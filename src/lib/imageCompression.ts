export const compressImage = (file: File, maxWidth = 800, quality = 0.7): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Could not compress image'));
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => reject(new Error('Could not load image'));
    };
    reader.onerror = () => reject(new Error('Could not read file'));
  });
};

export const formatPrice = (price: number): string => {
  if (price === 0) return 'Gratis';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export const PRODUCT_CATEGORIES = {
  karya: [
    'Kitab',
    'Buku Umum',
    'E-book/PDF',
    'Majalah/Bulletin',
    'Tulisan Lainnya',
  ],
  produk: [
    'Makanan dan Minuman',
    'Pakaian dan Fashion',
    'Kerajinan Tangan',
    'Herbal dan Kesehatan',
    'Produk Lainnya',
  ],
  jasa: [
    'Pendidikan/Kursus',
    'Konsultasi',
    'Toko/Retail',
    'Bengkel/Service',
    'Jasa Lainnya',
  ],
};

export const PRODUCT_TYPE_LABELS = {
  karya: 'Karya',
  produk: 'Produk',
  jasa: 'Jasa',
};
