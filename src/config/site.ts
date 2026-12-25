export const siteConfig = {
  name: "Yayasan Abhinaya Dakara Indonesia",
  shortName: "Abhinaya Dakara",
  description:
    "Meningkatkan kualitas sumber daya manusia Indonesia melalui program pendidikan dan pelatihan yang berkarakter, relevan, dan berwawasan global.",
  email: "info@abhinayadakara.org",
  phones: ["0813-1468-6080", "021-1129929"],
  address: {
    line1: "Jl. Sawangan Permai No.05",
    line2: "Grand Prestige Sawangan, Depok",
    line3: "Jawa Barat, Indonesia",
    short: "Jl. Sawangan Permai No.05, Grand Prestige Sawangan, Depok",
  },
  hours: ["Senin - Jumat : 08.00 - 17.00 WIB", "Sabtu - Minggu : Tutup"],
  mapsUrl: "https://www.google.com/maps?q=Jl.+Sawangan+Permai+No.05+Grand+Prestige+Sawangan+Depok",
  mapsEmbedUrl:
    "https://www.google.com/maps?q=Jl.+Sawangan+Permai+No.05+Grand+Prestige+Sawangan+Depok&output=embed",
  socials: [
    { label: "Facebook", href: "#", icon: "facebook" },
    { label: "Instagram", href: "#", icon: "instagram" },
    { label: "LinkedIn", href: "#", icon: "linkedin" },
    { label: "YouTube", href: "#", icon: "youtube" },
    { label: "Twitter", href: "#", icon: "twitter" },
  ],
} as const;

export type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };

export const navItems: NavItem[] = [
  { label: "Beranda", href: "/" },
  {
    label: "Tentang Kami",
    href: "/about",
    children: [
      { label: "Profil Yayasan", href: "/about" },
      { label: "Visi & Misi", href: "/about#visi-misi" },
      { label: "Profil Pembina", href: "/mentor-profile" },
      { label: "Struktur Organisasi", href: "/organization-structure" },
      { label: "Tim Pengajar & Pakar", href: "/teaching-team" },
    ],
  },
  { label: "Blog", href: "/blog" },
  { label: "Galeri", href: "/gallery" },
  {
    label: "Pelatihan",
    href: "/training",
    children: [
      { label: "Program Pelatihan", href: "/training" },
      { label: "Verifikasi Sertifikat", href: "/verify" },
    ],
  },
  { label: "Jurnal", href: "/journal" },
];

export const footerLinks = [
  {
    title: "Tentang",
    links: [
      { label: "Profil Yayasan", href: "/about" },
      { label: "Visi & Misi", href: "/about#visi-misi" },
      { label: "Struktur Organisasi", href: "/organization-structure" },
      { label: "Tim Pengajar & Pakar", href: "/teaching-team" },
    ],
  },
  {
    title: "Program",
    links: [
      { label: "Pelatihan", href: "/training" },
      { label: "Verifikasi Sertifikat", href: "/verify" },
      { label: "Jurnal", href: "/journal" },
      { label: "Blog", href: "/blog" },
      { label: "Galeri", href: "/gallery" },
    ],
  },
];
