import { BadgeCheck, BookOpen, Briefcase, ChartLine, Compass, Eye, Flag, FlaskConical, Globe, GraduationCap, Handshake, Heart, Laptop, Layers, Lightbulb, Presentation, Scale, Sprout, Star, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { IconTone } from "@/components/ui/icon-box";

export type FeatureItem = { icon: LucideIcon; tone: IconTone; title: string; description: string };

export const stats = [
  { value: 5, suffix: "+", label: "Program Unggulan" },
  { value: 20, suffix: "+", label: "Tim Pengajar" },
  { value: 10, suffix: "+", label: "Mitra Kerjasama" },
  { value: 500, suffix: "+", label: "Alumni" },
];

export const aboutHighlights: FeatureItem[] = [
  { icon: GraduationCap, tone: "blue", title: "Program Nyata & Terukur", description: "Pelatihan dan pendidikan berkarakter yang dirancang berdasarkan kebutuhan nyata dunia kerja dan akademik." },
  { icon: Handshake, tone: "amber", title: "Kolaborasi", description: "Bersinergi dengan lembaga pemerintah, swasta, dan perguruan tinggi dalam serta luar negeri." },
  { icon: Sprout, tone: "green", title: "Kemandirian", description: "Mendorong transformasi sosial melalui pendidikan yang menciptakan masyarakat cerdas dan mandiri." },
  { icon: Users, tone: "purple", title: "SDM Unggul", description: "Fokus utama kami mencetak sumber daya manusia yang kompeten dan berdaya saing tinggi." },
];

export const aboutChecklist = [
  "Program nyata & terukur berbasis kebutuhan industri",
  "Kolaborasi dengan berbagai lembaga dan perguruan tinggi",
  "Mencetak SDM kompeten dan berdaya saing global",
];

export const whyChooseUs: FeatureItem[] = [
  { icon: Globe, tone: "blue", title: "Jaringan Luas", description: "Kerjasama dengan berbagai lembaga dan perguruan tinggi ternama." },
  { icon: Layers, tone: "purple", title: "Program Relevan", description: "Dirancang berdasarkan kebutuhan dunia kerja dan perkembangan IPTEK." },
  { icon: BadgeCheck, tone: "green", title: "Komitmen Kualitas", description: "Istiqomah memberikan layanan terbaik kepada masyarakat Indonesia." },
  { icon: Presentation, tone: "amber", title: "Pengajar Kompeten", description: "Didukung oleh akademisi dan praktisi berpengalaman." },
];

export const values: FeatureItem[] = [
  { icon: Star, tone: "blue", title: "Integritas", description: "Konsisten dalam kebenaran dan kejujuran" },
  { icon: Lightbulb, tone: "amber", title: "Inovasi", description: "Terus beradaptasi dengan perkembangan zaman" },
  { icon: Heart, tone: "green", title: "Kepedulian", description: "Memperhatikan kebutuhan masyarakat" },
  { icon: Handshake, tone: "purple", title: "Kolaborasi", description: "Bekerja sama untuk dampak yang lebih besar" },
];

export const missions: FeatureItem[] = [
  { icon: Flag, tone: "blue", title: "Pendidikan Berkualitas", description: "Menyelenggarakan program pendidikan yang relevan dengan kebutuhan industri dan perkembangan zaman." },
  { icon: Handshake, tone: "amber", title: "Kolaborasi Strategis", description: "Membangun kemitraan dengan berbagai lembaga untuk memperluas dampak dan jangkauan." },
  { icon: Users, tone: "green", title: "Pengembangan SDM", description: "Menciptakan sumber daya manusia yang kompeten, inovatif, dan berintegritas tinggi." },
  { icon: Sprout, tone: "purple", title: "Kemandirian Masyarakat", description: "Mendorong transformasi sosial melalui pendidikan yang memberdayakan masyarakat." },
];

export const vision =
  "Mewujudkan lembaga pendidikan terdepan, berkontribusi dalam peningkatan kualitas sumber daya manusia Indonesia, berdaya saing global, berakhlak karimah dan menguasai teknologi.";

export const legalInfo = [
  { label: "Nama Yayasan", value: "Abhinaya Dakara Indonesia" },
  { label: "NPWP", value: "04.948.853.9-448.000" },
  { label: "Akta Notaris", value: "No. 01 Tanggal 11-01-2024", note: "Hilda Kurniati Sjafei, SH." },
  { label: "SK Kemenkumham", value: "No. AHU-0000929.AH.01.04", note: "Tahun 2024" },
];

export const timeline = [
  { year: "2024", label: "Pendirian Yayasan" },
  { year: "2024", label: "Program Perdana" },
  { year: "2024", label: "Kerjasama Awal" },
  { year: "2024", label: "Tim Pengajar" },
];

export type Person = { name: string; role: string; bio: string; photo?: string };

export const managers: Person[] = [
  { name: "Dr. Yudha Prapantja, MPd", role: "Ketua Umum", bio: "Adalah Dosen Pendidikan Guru Sekolah Dasar Di UMJ, Pakar Manajemen Pendidikan Islam, Dan Periset Kompetensi Pedagogik Guru.", photo: "/images/team/yudha.png" },
  { name: "Prof. Dr. Gofur Ahmad, S.T., M.M.", role: "Ketua Dewan Pembina", bio: "Adalah Guru Besar Bidang Ilmu Manajemen SDM Di FEB Universitas Muhammadiyah Jakarta (UMJ). Ia Dikenal Lewat Inovasi Human Big Data Dan Perancangan Aplikasi.", photo: "/images/team/gofur.png" },
  { name: "Prof. Dr. Agus Suradika", role: "Dewan Pembina", bio: "Adalah Seorang Akademisi Senior, Tokoh Organisasi Islam, Dan Guru Besar Ilmu Pendidikan Di Universitas Muhammadiyah Jakarta (UMJ)", photo: "/images/team/agus.png" },
  { name: "Prof. Dr. Herwina Bahar, M.A.", role: "Dewan Pembina", bio: "Adalah Salah Satu Akademisi Perempuan Terkemuka Dan Guru Besar Pertama Dari Fakultas Ilmu Pendidikan Universitas Muhammadiyah Jakarta (UMJ).", photo: "/images/team/herwina.png" },
  { name: "Dr. Rony Edward Utama, S.E., M.M.", role: "Ketua", bio: "Adalah Dosen FEB Univ. Muhammadiyah Jakarta, Peneliti Bidang Manajemen SDM & Operasi, Serta Penulis Buku & Jurnal Ilmiah.", photo: "/images/team/rony.png" },
];

export const featuredMentor = {
  name: "Prof. Dr. A. Gofur Ahmad",
  photo: "/images/team/gofur.png",
  role: "Ketua Dewan Pembina",
  tags: ["Guru Besar", "UIN Jakarta", "Pendidikan Islam"],
  bio: [
    "Prof. Dr. A. Gofur Ahmad adalah Guru Besar di Universitas Islam Negeri (UIN) Jakarta dengan spesialisasi di bidang Manajemen Pendidikan Islam. Beliau memiliki pengalaman lebih dari 30 tahun di dunia pendidikan tinggi dan penelitian.",
    "Sebagai Ketua Dewan Pembina, beliau bertanggung jawab memberikan arahan strategis dan pengawasan terhadap kebijakan yayasan untuk memastikan tercapainya visi dan misi yang telah ditetapkan.",
  ],
  facts: [
    { label: "Pengalaman", value: "30+ Tahun" },
    { label: "Publikasi", value: "50+ Karya Ilmiah" },
    { label: "Bidang", value: "Manajemen Pendidikan" },
  ],
};

export const mentors = [
  { photo: "/images/team/agus.png", name: "Prof. Dr. Agus Suradika", role: "Anggota Dewan Pembina", tags: ["Guru Besar", "UMJ", "Pendidikan"], bio: "Guru Besar di Universitas Muhammadiyah Jakarta dengan keahlian di bidang Manajemen Pendidikan. Berpengalaman luas dalam pengembangan kurikulum dan kebijakan pendidikan." },
  { photo: "/images/team/herwina.png", name: "Prof. Dr. Herwina Bahar", role: "Anggota Dewan Pembina", tags: ["Guru Besar", "UNJ", "Psikologi"], bio: "Guru Besar di Universitas Negeri Jakarta dengan spesialisasi Psikologi Pendidikan. Aktif dalam penelitian dan pengembangan model pembelajaran inovatif." },
];

export const mentorDuties: FeatureItem[] = [
  { icon: Flag, tone: "blue", title: "Pengarah Visi & Misi", description: "Memberikan arahan strategis untuk pengembangan visi dan misi yayasan agar sesuai dengan kebutuhan masyarakat dan perkembangan zaman." },
  { icon: Eye, tone: "amber", title: "Pengawasan Kebijakan", description: "Mengawasi pelaksanaan kebijakan yayasan dan memastikan seluruh program berjalan sesuai dengan ketentuan dan peraturan yang berlaku." },
  { icon: Handshake, tone: "green", title: "Jaringan Kerjasama", description: "Memperluas jaringan kerjasama dengan berbagai lembaga dan institusi untuk mendukung pengembangan program yayasan." },
  { icon: ChartLine, tone: "purple", title: "Evaluasi Program", description: "Melakukan evaluasi terhadap program-program yayasan dan memberikan rekomendasi perbaikan untuk peningkatan kualitas." },
  { icon: Scale, tone: "rose", title: "Penasehat Hukum", description: "Memberikan nasihat dan pertimbangan terkait aspek hukum dan regulasi dalam setiap kebijakan dan program yayasan." },
  { icon: Users, tone: "purple", title: "Pengembangan SDM", description: "Memberikan masukan untuk pengembangan sumber daya manusia di lingkungan yayasan agar lebih profesional dan kompeten." },
];

export type TeacherCategory = "Akademisi" | "Praktisi" | "Peneliti";

export type Teacher = {
  name: string; field: string; category: TeacherCategory; institution: string;
  education: string; highlight: string; icon: LucideIcon; bio: string; tags: string[];
};

export const teacherCategories: TeacherCategory[] = ["Akademisi", "Praktisi", "Peneliti"];

export const teachers: Teacher[] = [
  { name: "Prof. Dr. Ahmad Fauzi", field: "Pendidikan & Kurikulum", category: "Akademisi", institution: "Universitas Indonesia", education: "S3 Manajemen Pendidikan - UI", highlight: "15+ Publikasi Ilmiah", icon: BookOpen, bio: "Ahli di bidang pengembangan kurikulum dan evaluasi pendidikan. Berpengalaman mengajar di berbagai perguruan tinggi selama 20 tahun.", tags: ["Kurikulum", "Evaluasi", "Manajemen"] },
  { name: "Dr. Siti Rahayu, M.Pd", field: "Psikologi Pendidikan", category: "Akademisi", institution: "Universitas Gadjah Mada", education: "S3 Psikologi Pendidikan - UGM", highlight: "10+ Publikasi Ilmiah", icon: BookOpen, bio: "Spesialis dalam psikologi perkembangan dan pembelajaran. Aktif dalam penelitian tentang metode pembelajaran inovatif.", tags: ["Psikologi", "Pembelajaran", "Perkembangan"] },
  { name: "Dr. Bambang Wijaya", field: "Manajemen Pendidikan", category: "Praktisi", institution: "Universitas Pendidikan Indonesia", education: "S3 Manajemen Pendidikan - UPI", highlight: "Konsultan Pendidikan", icon: Briefcase, bio: "Praktisi pendidikan dengan pengalaman sebagai konsultan di berbagai lembaga pendidikan nasional dan internasional.", tags: ["Manajemen", "Konsultan", "Kebijakan"] },
  { name: "Prof. Dr. Dewi Kartika", field: "Pengembangan SDM", category: "Peneliti", institution: "Institut Teknologi Bandung", education: "S3 Pengembangan SDM - ITB", highlight: "25+ Penelitian", icon: FlaskConical, bio: "Peneliti senior di bidang pengembangan sumber daya manusia. Aktif dalam berbagai proyek penelitian nasional dan internasional.", tags: ["SDM", "Penelitian", "Inovasi"] },
  { name: "Dr. Hendra Gunawan", field: "Teknologi Pendidikan", category: "Akademisi", institution: "Universitas Brawijaya", education: "S3 Teknologi Pendidikan - UB", highlight: "E-Learning Specialist", icon: Laptop, bio: "Ahli di bidang teknologi pendidikan dan e-learning. Mengembangkan berbagai platform pembelajaran digital inovatif.", tags: ["E-Learning", "Digital", "Inovasi"] },
  { name: "Dr. Nina Herlina", field: "Penelitian & Pengembangan", category: "Peneliti", institution: "Universitas Padjadjaran", education: "S3 Penelitian Pendidikan - UNPAD", highlight: "20+ Penelitian", icon: FlaskConical, bio: "Peneliti di bidang pengembangan model pembelajaran. Fokus pada inovasi dan peningkatan kualitas pengajaran.", tags: ["Penelitian", "Model Pembelajaran", "Inovasi"] },
  { name: "Dr. Rudi Santoso", field: "Konsultan Pendidikan", category: "Praktisi", institution: "Konsultan Pendidikan Mandiri", education: "S3 Manajemen Pendidikan - UGM", highlight: "Proyek Internasional", icon: Globe, bio: "Praktisi pendidikan dengan pengalaman sebagai konsultan di berbagai proyek pendidikan berskala nasional dan internasional.", tags: ["Konsultan", "Internasional", "Proyek"] },
  { name: "Dr. Mira Andini", field: "Evaluasi Pendidikan", category: "Akademisi", institution: "Universitas Negeri Malang", education: "S3 Evaluasi Pendidikan - UNM", highlight: "12+ Publikasi Ilmiah", icon: BookOpen, bio: "Ahli di bidang evaluasi dan asesmen pendidikan. Mengembangkan berbagai instrumen penilaian pembelajaran yang inovatif.", tags: ["Evaluasi", "Asesmen", "Pengukuran"] },
  { name: "Prof. Dr. Budi Hartono", field: "Kebijakan Pendidikan", category: "Peneliti", institution: "Universitas Diponegoro", education: "S3 Kebijakan Pendidikan - UNDIP", highlight: "30+ Penelitian", icon: FlaskConical, bio: "Peneliti senior di bidang kebijakan pendidikan. Aktif dalam perumusan pendidikan di tingkat nasional.", tags: ["Kebijakan", "Analisis", "Regulasi"] },
];

export const trainings: FeatureItem[] = [
  { icon: GraduationCap, tone: "blue", title: "Pelatihan Kompetensi Guru", description: "Peningkatan kompetensi pedagogik dan profesional tenaga pendidik." },
  { icon: Users, tone: "green", title: "Manajemen SDM", description: "Pengembangan kapasitas manajerial dan kepemimpinan organisasi." },
  { icon: Compass, tone: "amber", title: "Pengembangan Kurikulum", description: "Perancangan kurikulum yang relevan dengan kebutuhan industri." },
  { icon: Lightbulb, tone: "purple", title: "Inovasi Pembelajaran Digital", description: "Pemanfaatan teknologi dan e-learning dalam proses belajar." },
  { icon: Layers, tone: "rose", title: "Penulisan Karya Ilmiah", description: "Pendampingan penulisan artikel jurnal dan publikasi ilmiah." },
];
