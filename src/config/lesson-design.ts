/**
 * Konten statis pelatihan Computational Thinking (CT) + Lesson Design Canvas.
 * Ubah teks di sini tanpa menyentuh komponen.
 */

export const STAGES = [
  { key: "intro", label: "Pendahuluan", short: "Gambaran materi" },
  { key: "concepts", label: "Konsep Dasar", short: "4 pilar CT" },
  { key: "apply", label: "Penerapan", short: "Lesson Design Canvas" },
  { key: "action", label: "Aksi & Evaluasi", short: "Diskusi AI Tutor" },
] as const;

/** Tahap 4 = halaman hasil (dokumen rencana). */
export const RESULT_STAGE = STAGES.length;

export const LEARNING_OBJECTIVES = [
  "Memahami pengertian dan empat pilar Computational Thinking (CT).",
  "Mengaitkan CT dengan masalah belajar nyata di kelas.",
  "Menggunakan Lesson Design Canvas untuk merancang intervensi pembelajaran.",
  "Menyusun rencana aksi dan rencana evaluasi bersama AI Tutor.",
];

export const CT_INTRO = {
  title: "Apa itu Computational Thinking?",
  body: "Computational Thinking adalah cara berpikir untuk menyelesaikan masalah secara terstruktur, seperti cara seorang perancang sistem bekerja. CT bukan pelajaran coding. CT adalah kebiasaan berpikir yang bisa dipakai di semua mata pelajaran.",
  classroom: [
    { title: "Masalah jadi jelas", body: "Guru memecah kesulitan belajar siswa menjadi bagian kecil yang bisa ditangani satu per satu." },
    { title: "Pola terlihat", body: "Kesalahan yang berulang pada banyak siswa menjadi petunjuk intervensi yang tepat." },
    { title: "Fokus pada inti", body: "Guru memilih informasi yang paling penting agar materi tidak berlebihan." },
    { title: "Langkah terukur", body: "Kegiatan disusun berurutan sehingga mudah dilaksanakan dan dievaluasi." },
  ],
};

export const CT_PILLARS = [
  {
    key: "decomposition",
    title: "Decomposition",
    subtitle: "Dekomposisi",
    summary: "Memecah masalah besar menjadi bagian-bagian kecil yang lebih mudah ditangani.",
    example: "Materi ekosistem dipecah menjadi: komponen biotik, komponen abiotik, rantai makanan, dan interaksi antarkomponen.",
    color: "blue",
  },
  {
    key: "pattern",
    title: "Pattern Recognition",
    subtitle: "Pengenalan Pola",
    summary: "Mengenali kesamaan, keteraturan, atau kecenderungan dari suatu permasalahan.",
    example: "Banyak siswa keliru di soal cerita yang sama: mereka langsung menghitung tanpa menulis apa yang diketahui.",
    color: "purple",
  },
  {
    key: "abstraction",
    title: "Abstraction",
    subtitle: "Abstraksi",
    summary: "Memilih informasi penting dan mengabaikan detail yang tidak relevan.",
    example: "Untuk memahami fotosintesis, fokus pada input (cahaya, air, CO₂) dan output (glukosa, O₂), bukan seluruh reaksi kimia.",
    color: "amber",
  },
  {
    key: "algorithm",
    title: "Algorithm",
    subtitle: "Algoritma",
    summary: "Menyusun langkah-langkah penyelesaian secara runtut dan sistematis.",
    example: "Langkah menulis paragraf: tentukan ide pokok, tulis 3 kalimat pendukung, beri kalimat penutup, periksa ejaan.",
    color: "green",
  },
] as const;

export type CanvasColumnKey = "needs" | "interventions" | "outcomes" | "skills";

export const CANVAS_COLUMNS: {
  key: CanvasColumnKey;
  no: number;
  title: string;
  question: string;
  guide: string[];
  detail: string;
  options: string[];
  maxSelect?: number;
  noteLabel: string;
  color: "blue" | "purple" | "amber" | "green";
}[] = [
  {
    key: "needs",
    no: 1,
    title: "Learning Need",
    question: "Apa kebutuhan pembelajaran?",
    guide: ["Apa kebutuhan pembelajaran?", "Apa kesulitan yang dialami peserta didik?", "Apa tiga prioritas utama yang perlu diperbaiki?"],
    detail: "Pilih maksimal 3 kesulitan belajar paling mendesak pada kelompok siswa Anda. Urutan klik menentukan nomor prioritas (1 = paling penting).",
    options: [
      "Kesulitan melanjutkan tugas yang diberikan",
      "Kesulitan menjelaskan pengetahuan baru",
      "Kesulitan mengingat pengetahuan",
      "Takut gagal",
      "Tidak menindaklanjuti umpan balik",
      "Kesulitan memahami gagasan besar",
      "Kesulitan mengorganisasi ide",
      "Kurang ide orisinal",
      "Sulit mengaitkan pengetahuan baru dengan konsep yang lebih luas",
      "Kesulitan menyusun ide menjadi karya yang runtut",
      "Terlalu bergantung pada guru",
    ],
    maxSelect: 3,
    noteLabel: "Kebutuhan lain",
    color: "blue",
  },
  {
    key: "interventions",
    no: 2,
    title: "Intervention",
    question: "Apa intervensinya?",
    guide: ["Intervensi apa yang akan dilakukan?", "Tools apa yang akan digunakan?", "Bagaimana strategi penerapannya?"],
    detail: "Pilih alat bantu berpikir yang akan dipakai, lalu tulis singkat untuk apa dan bagaimana alat itu digunakan di kelas.",
    options: ["Graphic Organisers", "Thinking Framework", "Block Building", "Talking Toolkit"],
    noteLabel: "Strategi penerapan",
    color: "purple",
  },
  {
    key: "outcomes",
    no: 3,
    title: "Academic Outcomes",
    question: "Hasil akademik apa yang ingin ditingkatkan?",
    guide: ["Hasil akademik apa yang ingin ditingkatkan?", "Pemahaman, menulis, mengingat, atau menjelaskan?"],
    detail: "Lingkari (pilih) hasil akademik yang Anda harapkan meningkat setelah intervensi.",
    options: ["Pemahaman (Comprehension)", "Menulis (Writing)", "Mengingat (Recall)", "Penjelasan Lisan (Verbal Explanations)"],
    noteLabel: "Hasil lain",
    color: "amber",
  },
  {
    key: "skills",
    no: 4,
    title: "Skills & Behaviours",
    question: "Keterampilan dan perilaku apa yang ingin ditumbuhkan?",
    guide: ["Keterampilan apa yang ingin dikembangkan?", "Bagaimana siswa berkolaborasi, berpikir kritis, dan menyelesaikan masalah?"],
    detail: "Kemajuan pendidikan yang lebih luas: ingin siswa menjadi pribadi seperti apa?",
    options: [
      "Belajar Bersama",
      "Berkomunikasi dengan Jelas",
      "Berpikir Tuntas",
      "Merefleksikan Belajar",
      "Kreatif",
      "Membuat Keterkaitan",
      "Tetap Terlibat",
      "Membangun Ketangguhan",
    ],
    noteLabel: "Gambaran siswa yang diharapkan",
    color: "green",
  },
];

export type QuestionKey =
  | "kondisi"
  | "kendala"
  | "decomposition"
  | "pattern"
  | "abstraction"
  | "algorithm"
  | "aksi"
  | "evaluasi";

export const QUESTIONS: { key: QuestionKey; title: string; prompt: string; hint: string; placeholder: string }[] = [
  {
    key: "kondisi",
    title: "Kondisi",
    prompt: "Apa tujuan belajar dan bagaimana situasi siswa saat ini?",
    hint: "Gambarkan tujuan pembelajaran dan kondisi nyata siswa: kemampuan awal, minat, jumlah siswa, fasilitas.",
    placeholder: "Contoh: Siswa kelas VII diharapkan memahami interaksi dalam ekosistem. Saat ini sebagian besar siswa hanya menghafal istilah...",
  },
  {
    key: "kendala",
    title: "Kendala",
    prompt: "Apa yang membuat tujuan pembelajaran tersebut sulit dicapai?",
    hint: "Sebutkan hambatan dari sisi siswa, materi, waktu, atau sarana.",
    placeholder: "Contoh: Siswa sulit membayangkan hubungan antarkomponen karena materi abstrak dan waktu praktik terbatas...",
  },
  {
    key: "decomposition",
    title: "Decomposition",
    prompt: "Bagaimana memecah tujuan atau masalah menjadi langkah-langkah kecil?",
    hint: "Pecah tujuan besar menjadi sub-tujuan atau bagian materi yang bisa dicapai bertahap.",
    placeholder: "Contoh: 1) mengenali komponen biotik, 2) mengenali komponen abiotik, 3) memetakan hubungan keduanya...",
  },
  {
    key: "pattern",
    title: "Pattern Recognition",
    prompt: "Pola apa yang dapat ditemukan dari masalah atau materi pembelajaran?",
    hint: "Cari kesalahan yang berulang, kesamaan antarmateri, atau kebiasaan belajar siswa.",
    placeholder: "Contoh: Siswa selalu tertukar antara produsen dan konsumen di setiap soal rantai makanan...",
  },
  {
    key: "abstraction",
    title: "Abstraction",
    prompt: "Informasi apa yang penting dan apa yang bisa diabaikan?",
    hint: "Tentukan konsep inti yang wajib dikuasai dan detail yang bisa ditunda.",
    placeholder: "Contoh: Penting: aliran energi dan peran tiap komponen. Bisa diabaikan dulu: nama ilmiah spesies...",
  },
  {
    key: "algorithm",
    title: "Algorithm",
    prompt: "Bagaimana urutan kegiatan pembelajaran yang paling efektif?",
    hint: "Susun urutan kegiatan dari pembuka sampai penutup.",
    placeholder: "Contoh: 1) Apersepsi foto lingkungan sekolah, 2) Observasi kelompok, 3) Membuat peta konsep, 4) Presentasi...",
  },
  {
    key: "aksi",
    title: "Aksi",
    prompt: "Bagaimana pembelajaran akan dilaksanakan?",
    hint: "Tulis rencana awal Anda. Setelah itu, matangkan bersama AI Tutor di panel samping.",
    placeholder: "Contoh: Dilaksanakan 2 pertemuan, siswa bekerja dalam kelompok 4 orang dengan lembar kerja graphic organiser...",
  },
  {
    key: "evaluasi",
    title: "Evaluasi",
    prompt: "Apakah solusi berhasil? Apa yang perlu diperbaiki?",
    hint: "Jika belum dilaksanakan, tulis bagaimana Anda akan mengukur keberhasilannya. Jangan mengisi hasil yang belum terjadi.",
    placeholder: "Contoh: Belum dilaksanakan. Keberhasilan akan dilihat dari kuis peta konsep dan observasi diskusi kelompok...",
  },
];

/** Pertanyaan 1–6 dikerjakan di tahap Penerapan; 7–8 di tahap Aksi & Evaluasi bersama AI Tutor. */
export const APPLY_QUESTION_COUNT = 6;

export const IDENTITY_FIELDS = [
  { key: "teacherName", label: "Nama Guru", placeholder: "Nama lengkap" },
  { key: "subject", label: "Mata Pelajaran", placeholder: "Contoh: IPA" },
  { key: "grade", label: "Kelas", placeholder: "Contoh: VII B" },
  { key: "topic", label: "Materi Pembelajaran", placeholder: "Contoh: Ekosistem" },
] as const;

export type IdentityKey = (typeof IDENTITY_FIELDS)[number]["key"];
