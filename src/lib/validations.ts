import { z } from "zod";

/** Boleh kosong, path upload internal (/media/...), atau URL http(s). */
const mediaUrl = (label: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || v.startsWith("/media/") || /^https?:\/\//.test(v), `${label} tidak valid`);

export const messageSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter"),
  email: z.string().trim().email("Email tidak valid"),
  subject: z.string().trim().min(3, "Subjek minimal 3 karakter"),
  body: z.string().trim().min(10, "Pesan minimal 10 karakter"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const postSchema = z.object({
  title: z.string().trim().min(5, "Judul minimal 5 karakter"),
  excerpt: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(300, "Ringkasan maksimal 300 karakter"),
  content: z.string().trim().min(20, "Konten minimal 20 karakter"),
  categoryName: z.string().trim().min(2, "Kategori wajib diisi"),
  coverImage: mediaUrl("Gambar sampul"),
  videoUrl: mediaUrl("Video"),
  published: z.boolean(),
});

const intField = (label: string, { min = 0, max = 2_000_000_000 } = {}) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || (/^-?\d{1,10}$/.test(v) && Number(v) >= min && Number(v) <= max), `${label} tidak valid`);

/** Boleh kosong atau tanggal format YYYY-MM-DD. */
const dateField = (label: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), `${label} tidak valid`);

export const packageSchema = z.object({
  name: z.string().trim().min(3, "Nama paket minimal 3 karakter").max(80, "Nama paket maksimal 80 karakter"),
  tagline: z.string().trim().max(140, "Deskripsi singkat maksimal 140 karakter"),
  price: intField("Harga"),
  priceUnit: z.string().trim().max(30, "Satuan maksimal 30 karakter"),
  features: z.string().trim().min(3, "Isi minimal satu fasilitas"),
  sortOrder: intField("Urutan", { min: -9999, max: 9999 }),
  originalPrice: intField("Harga coret"),
  category: z.string().trim().max(40, "Label maksimal 40 karakter"),
  badge: z.string().trim().max(60, "Lencana maksimal 60 karakter"),
  duration: z.string().trim().max(40, "Durasi maksimal 40 karakter"),
  level: z.string().trim().max(40, "Level maksimal 40 karakter"),
  startDate: dateField("Tanggal mulai"),
  deadline: dateField("Batas pendaftaran"),
  instructorName: z.string().trim().max(80, "Nama instruktur maksimal 80 karakter"),
  instructorTitle: z.string().trim().max(160, "Deskripsi instruktur maksimal 160 karakter"),
  instructorPhoto: mediaUrl("Foto instruktur"),
  highlighted: z.boolean(),
  published: z.boolean(),
});

export const reviewSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80, "Nama maksimal 80 karakter"),
  role: z.string().trim().max(100, "Jabatan maksimal 100 karakter"),
  content: z.string().trim().min(10, "Ulasan minimal 10 karakter").max(600, "Ulasan maksimal 600 karakter"),
  rating: z.string().refine((v) => /^[1-5]$/.test(v), "Rating harus 1-5"),
  photo: mediaUrl("Foto"),
  packageId: z.string().trim(),
  published: z.boolean(),
});
