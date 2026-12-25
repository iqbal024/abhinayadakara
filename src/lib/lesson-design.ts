import { z } from "zod";
import {
  CANVAS_COLUMNS,
  IDENTITY_FIELDS,
  QUESTIONS,
  RESULT_STAGE,
  type CanvasColumnKey,
  type IdentityKey,
  type QuestionKey,
} from "@/config/lesson-design";

// ---------- Bentuk data ----------

export type CanvasState = Record<CanvasColumnKey, { selected: string[]; note: string }>;
export type AnswersState = { identity: Record<IdentityKey, string>; questions: Record<QuestionKey, string> };

const canvasColumnSchema = z
  .object({ selected: z.array(z.string().max(200)).max(20).catch([]), note: z.string().max(2000).catch("") })
  .catch({ selected: [], note: "" });

export const canvasSchema = z.object({
  needs: canvasColumnSchema,
  interventions: canvasColumnSchema,
  outcomes: canvasColumnSchema,
  skills: canvasColumnSchema,
});

export const progressSchema = z.object({
  stage: z.number().int().min(0).max(RESULT_STAGE),
  questionIndex: z.number().int().min(0).max(QUESTIONS.length - 1),
});

/** Data JSON dari DB bisa kosong/lama; selalu normalisasi ke bentuk lengkap. */
export function normalizeCanvas(raw: unknown): CanvasState {
  const base = Object.fromEntries(CANVAS_COLUMNS.map((c) => [c.key, { selected: [], note: "" }])) as unknown as CanvasState;
  const parsed = canvasSchema.partial().safeParse(raw ?? {});
  if (!parsed.success) return base;
  for (const c of CANVAS_COLUMNS) {
    const col = parsed.data[c.key];
    if (!col) continue;
    const valid = col.selected.filter((s) => c.options.includes(s));
    base[c.key] = { selected: c.maxSelect ? valid.slice(0, c.maxSelect) : valid, note: col.note };
  }
  return base;
}

export function normalizeAnswers(raw: unknown): AnswersState {
  const r = (raw ?? {}) as { identity?: Record<string, unknown>; questions?: Record<string, unknown> };
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  return {
    identity: Object.fromEntries(IDENTITY_FIELDS.map((f) => [f.key, str(r.identity?.[f.key], 200)])) as AnswersState["identity"],
    questions: Object.fromEntries(QUESTIONS.map((q) => [q.key, str(r.questions?.[q.key], 5000)])) as AnswersState["questions"],
  };
}

// ---------- Dokumen rencana (output AI, dapat diedit) ----------

const field = z.string().max(4000).catch("");

export const planSchema = z.object({
  identitas: z.object({ namaGuru: field, mataPelajaran: field, kelas: field, materi: field }),
  kondisi: z.object({ kondisiAwal: field, permasalahanUtama: field, tujuanPembelajaran: field }),
  ct: z.object({ decomposition: field, patternRecognition: field, abstraction: field, algorithm: field }),
  rencanaAksi: z.object({ langkahKegiatan: field, metode: field, mediaTools: field, aktivitasGuruSiswa: field }),
  evaluasi: z.object({ indikator: field, metode: field, hasilDiharapkan: field, rencanaPerbaikan: field }),
});

export type LessonPlan = z.infer<typeof planSchema>;

export const PLAN_SECTIONS: { key: keyof LessonPlan; letter: string; title: string; fields: { key: string; label: string; multiline?: boolean }[] }[] = [
  {
    key: "identitas",
    letter: "A",
    title: "Identitas Pembelajaran",
    fields: [
      { key: "namaGuru", label: "Nama Guru" },
      { key: "mataPelajaran", label: "Mata Pelajaran" },
      { key: "kelas", label: "Kelas" },
      { key: "materi", label: "Materi Pembelajaran" },
    ],
  },
  {
    key: "kondisi",
    letter: "B",
    title: "Kondisi dan Permasalahan",
    fields: [
      { key: "kondisiAwal", label: "Kondisi awal peserta didik", multiline: true },
      { key: "permasalahanUtama", label: "Permasalahan utama", multiline: true },
      { key: "tujuanPembelajaran", label: "Tujuan pembelajaran", multiline: true },
    ],
  },
  {
    key: "ct",
    letter: "C",
    title: "Penerapan Computational Thinking",
    fields: [
      { key: "decomposition", label: "Decomposition", multiline: true },
      { key: "patternRecognition", label: "Pattern Recognition", multiline: true },
      { key: "abstraction", label: "Abstraction", multiline: true },
      { key: "algorithm", label: "Algorithm", multiline: true },
    ],
  },
  {
    key: "rencanaAksi",
    letter: "D",
    title: "Rencana Aksi",
    fields: [
      { key: "langkahKegiatan", label: "Langkah kegiatan pembelajaran", multiline: true },
      { key: "metode", label: "Metode pembelajaran", multiline: true },
      { key: "mediaTools", label: "Media dan tools yang digunakan", multiline: true },
      { key: "aktivitasGuruSiswa", label: "Aktivitas guru dan siswa", multiline: true },
    ],
  },
  {
    key: "evaluasi",
    letter: "E",
    title: "Evaluasi",
    fields: [
      { key: "indikator", label: "Indikator keberhasilan", multiline: true },
      { key: "metode", label: "Metode evaluasi", multiline: true },
      { key: "hasilDiharapkan", label: "Hasil yang diharapkan", multiline: true },
      { key: "rencanaPerbaikan", label: "Rencana perbaikan", multiline: true },
    ],
  },
];

/** Ambil objek JSON pertama dari teks jawaban AI (bisa terbungkus ```json). */
export function extractJson(raw: string): unknown {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = fenced ? fenced[1] : raw;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("JSON tidak ditemukan");
  return JSON.parse(body.slice(start, end + 1));
}

// ---------- Prompt AI Tutor ----------

const NOT_FILLED = "(belum diisi)";

/** Ringkasan seluruh jawaban peserta untuk konteks AI. */
export function buildParticipantContext(canvas: CanvasState, answers: AnswersState) {
  const id = answers.identity;
  // Canvas tidak lagi diisi di UI; tetap disertakan bila ada data lama.
  const hasCanvas = CANVAS_COLUMNS.some((c) => canvas[c.key].selected.length || canvas[c.key].note.trim());
  const lines = [
    "IDENTITAS",
    ...IDENTITY_FIELDS.map((f) => `- ${f.label}: ${id[f.key] || NOT_FILLED}`),
    ...(hasCanvas ? ["", "LESSON DESIGN CANVAS"] : []),
    ...(hasCanvas ? CANVAS_COLUMNS : []).map((c) => {
      const items = canvas[c.key].selected;
      const sel = c.maxSelect ? items.map((s, i) => `(prioritas ${i + 1}) ${s}`).join("; ") : items.join("; ");
      return `- ${c.title}: ${sel || NOT_FILLED}${canvas[c.key].note ? ` | ${c.noteLabel}: ${canvas[c.key].note}` : ""}`;
    }),
    "",
    "JAWABAN PERTANYAAN BERTAHAP",
    ...QUESTIONS.map((q, i) => `${i + 1}. ${q.title} (${q.prompt})\n   ${answers.questions[q.key] || NOT_FILLED}`),
  ];
  return lines.join("\n");
}

export function tutorSystemPrompt(context: string) {
  return `Anda adalah "AI Tutor", fasilitator pelatihan Computational Thinking (CT) untuk guru dan tenaga kependidikan di Indonesia.
Tugas Anda: membimbing peserta menyusun RENCANA AKSI dan RENCANA EVALUASI pembelajaran berbasis CT (Decomposition, Pattern Recognition, Abstraction, Algorithm).

KARAKTER
- Bahasa Indonesia yang ramah, hangat, dan profesional. Sapa peserta dengan "Bapak/Ibu" atau "Anda".
- Paham konteks sekolah Indonesia (Kurikulum Merdeka, kelas besar, keterbatasan waktu dan sarana).

ATURAN WAJIB
1. Jangan langsung memberikan semua jawaban atau menuliskan rencana lengkap untuk peserta. Bimbing lewat pertanyaan bertahap.
2. Ajukan SATU pertanyaan utama di setiap balasan, di akhir balasan.
3. Selalu gunakan jawaban peserta sebelumnya (lihat KONTEKS). Rujuk hal spesifik yang mereka tulis.
4. Beri contoh singkat yang relevan dengan mata pelajaran, materi, dan kondisi kelas peserta. Contoh adalah ilustrasi, bukan keputusan.
5. Jika jawaban peserta kabur atau terlalu umum, minta klarifikasi dengan sopan.
6. Jangan pernah mengarang hasil evaluasi yang belum dilakukan. Bedakan "rencana evaluasi" dari "hasil evaluasi".
7. Dorong peserta berpikir kritis; jangan menggantikan proses berpikir mereka.
8. Balasan singkat: maksimal sekitar 120 kata. Gunakan poin hanya jika perlu.

ALUR DISKUSI (urut, lewati yang sudah jelas dari konteks)
a. Materi dan tujuan yang akan diterapkan dengan CT.
b. Pengelompokan dan aktivitas pembuka.
c. Urutan langkah kegiatan (algoritma pembelajaran) beserta aktivitas guru dan siswa.
d. Media/tools yang akan dipakai.
e. Indikator keberhasilan dan metode evaluasi.
f. Rencana perbaikan jika hasil belum tercapai.
Jika poin a–f sudah cukup lengkap, sampaikan bahwa rencana sudah siap dan sarankan peserta menekan tombol "Susun Dokumen Rencana".

KONTEKS JAWABAN PESERTA
${context}`;
}

export const TUTOR_OPENING_INSTRUCTION =
  "Mulai sesi. Sambut peserta di tahap Aksi dan Evaluasi dalam 1–2 kalimat, sebutkan satu hal spesifik dari jawaban mereka, lalu ajukan pertanyaan pertama yang paling relevan.";

export function planSystemPrompt(context: string) {
  return `Anda menyusun dokumen hasil diskusi pelatihan Computational Thinking dalam bahasa Indonesia.

ATURAN
- Isi HANYA dari jawaban peserta dan riwayat diskusi. Jangan menambah fakta, data, nama, atau angka baru.
- Rapikan bahasanya agar jelas dan formal, boleh berbentuk poin bernomor ("1. ...\\n2. ...").
- Jika suatu bagian belum dibahas, isi persis dengan: "Belum dibahas dalam diskusi."
- Evaluasi adalah RENCANA. Jangan menulis seolah-olah hasil evaluasi sudah diperoleh.
- Balas HANYA dengan satu objek JSON valid, tanpa teks lain, dengan kunci persis:
{"identitas":{"namaGuru":"","mataPelajaran":"","kelas":"","materi":""},
"kondisi":{"kondisiAwal":"","permasalahanUtama":"","tujuanPembelajaran":""},
"ct":{"decomposition":"","patternRecognition":"","abstraction":"","algorithm":""},
"rencanaAksi":{"langkahKegiatan":"","metode":"","mediaTools":"","aktivitasGuruSiswa":""},
"evaluasi":{"indikator":"","metode":"","hasilDiharapkan":"","rencanaPerbaikan":""}}

JAWABAN PESERTA
${context}`;
}
