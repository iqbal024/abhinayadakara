# Yayasan Abhinaya Dakara Indonesia

Next.js 16 · TypeScript · Tailwind CSS 4 · shadcn-style UI · PostgreSQL · Prisma · Auth.js · Vercel

## Menjalankan

```bash
npm install
cp .env.example .env        # isi DATABASE_URL, AUTH_SECRET (npx auth secret)
npm run db:push             # buat tabel
npm run db:seed             # admin + kategori awal
npm run dev
```

Login: `/login` (default `admin@abhinayadakara.org` / `admin12345`, ubah lewat `ADMIN_EMAIL` / `ADMIN_PASSWORD` sebelum seed).

## Struktur

```
src/
  app/(public)/      halaman publik (home, about, blog, contact, ...)
  app/login          halaman login
  app/dashboard      dashboard (dilindungi): artikel, pesan masuk
  components/ui      primitif (button, input, badge, avatar, icon-box, ...)
  components/layout  navbar, topbar, footer, page-hero, section, ...
  components/cards   kartu reusable (feature, person, teacher, org-node)
  components/blog    post-card, post-grid
  components/forms   contact-form, login-form
  components/dashboard
  config/            site.ts (menu, kontak) & content.ts (teks/data statis)
  actions/           server actions (auth, post, message)
  lib/               prisma, queries, validations, utils, session
prisma/              schema.prisma, seed.ts
```

## Mengelola konten

- **Blog**: login → Dashboard → Artikel Blog. Artikel berstatus *Terbit* tampil di `/blog` dan beranda.
- **Menu / kontak / footer**: edit `src/config/site.ts`.
- **Teks Pengurus, Tim Pengajar, Pelatihan**: edit `src/config/content.ts`.
- **Foto**: isi field `photo` pada data Person (taruh file di `public/`).

## Upload gambar & video

Form artikel (Dashboard, Artikel Blog) punya upload gambar sampul (maks 2 MB: JPG, PNG, WebP, GIF) dan video (maks 10 MB: MP4, WebM).
File disimpan di tabel `Media` (PostgreSQL) dan disajikan lewat `/media/[id]`. Batas ada di `src/config/upload.ts`.
Setelah update, jalankan `npm run db:push` untuk membuat tabel `Media` dan kolom `videoUrl`.

> Vercel membatasi body request fungsi serverless sebesar 4,5 MB, jadi video di atas itu gagal diunggah di Vercel.
> Di server sendiri (VPS/Docker) batas 10 MB berjalan penuh. Untuk Vercel, pindahkan penyimpanan ke Vercel Blob / S3.

## Pelatihan CT: Rancang Pembelajaran + AI Tutor

Menu dashboard **Pelatihan CT** (`/dashboard/lesson-design`). Saat ini satu alur untuk semua user yang login; tiap user punya jawaban, riwayat chat, dan dokumen rencana sendiri.

Alur: Pendahuluan → Konsep Dasar (4 pilar CT, alur atas ke bawah) → Penerapan (identitas + pertanyaan 1–6 dalam satu halaman, digulir ke bawah) → Aksi & Evaluasi (pertanyaan 7–8 + chat AI Tutor) → dokumen rencana (edit, simpan, unduh PDF via cetak browser, selesaikan pelatihan).

- Konten teks/pertanyaan: `src/config/lesson-design.ts`.
- Prompt & format dokumen: `src/lib/lesson-design.ts`.
- Panggilan AI (server-side, key tidak pernah ke browser): `src/lib/ai.ts`, diatur lewat `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_BASE_URL`.
- Server actions: `src/actions/lesson-design.ts`. Progres tersimpan otomatis (debounce 1,2 detik) dan dilanjutkan dari posisi terakhir.
- Kolom `LessonDesign.canvas` tetap ada untuk data lama, tetapi Canvas tidak lagi ditampilkan.
- Tabel baru: `LessonDesign`, `TutorMessage`. Jalankan `npm run db:push` setelah update.

## Etalase pelatihan & halaman detail

- Hero beranda menampilkan maks 5 paket terbit (yang "Terpopuler" lebih dulu), berganti otomatis. Klik kartu → `/training/[id]`.
- Halaman detail memakai field paket + **Deskripsi Lengkap** (field baru di form paket).

## Sertifikat & verifikasi QR

- Dashboard → **Sertifikat** (`/dashboard/certificates`): buat satu atau banyak penerima (tempel `Nama ; NIP ; Predikat` per baris, atau 3 kolom dari Excel), pratinjau langsung, terbitkan, cetak/PDF (A4 landscape), cabut, pulihkan.
- Saat diterbitkan, sertifikat mendapat nomor urut tahunan `0001/ADI-SERT/XII/2026` dan QR berisi `NEXT_PUBLIC_SITE_URL/verify/<kode>`.
- Publik: `/verify` (pindai QR via kamera, unggah foto QR, atau cek manual nomor + nama) dan `/verify/<kode>` (status Terverifikasi / Dicabut / Tidak ditemukan, NIP disamarkan, bisa unduh PDF).
- Nilai bawaan (penanda tangan, kode nomor, predikat): `src/config/certificate.ts`.
- **Wajib** set `NEXT_PUBLIC_SITE_URL` ke domain produksi sebelum menerbitkan, agar QR mengarah ke domain yang benar.
- Kamera butuh HTTPS (atau `localhost`).
- Tabel/kolom baru: `Certificate`, `TrainingPackage.description`. Jalankan `npm run db:push`.

## Deploy ke Vercel

Set env `DATABASE_URL`, `AUTH_SECRET`. `postinstall` otomatis menjalankan `prisma generate`.
Jalankan `npm run db:push` dan `npm run db:seed` sekali ke database produksi.
