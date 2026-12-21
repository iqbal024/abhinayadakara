import type { Metadata } from "next";
import { Coins, FileText, GraduationCap, Handshake, Laptop, Presentation, Users } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { OrgLevel, OrgNode } from "@/components/cards/org-node";

export const metadata: Metadata = { title: "Struktur Organisasi" };

export default function OrganizationStructurePage() {
  return (
    <>
      <PageHero breadcrumb="Struktur Organisasi" title="Struktur" highlight="Organisasi" description="Susunan kepengurusan Yayasan Abhinaya Dakara Indonesia yang terdiri dari para akademisi dan profesional berpengalaman." />

      <Section>
        <SectionHeading align="center" eyebrow="Struktur" title="Bagan Struktur Organisasi" description="Susunan kepengurusan Yayasan Abhinaya Dakara Indonesia" />

        <div className="flex flex-col items-center gap-0">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">Pembina / Penasihat</p>
          <div className="flex gap-4">
            <OrgNode accent="navy" title="Pembina" subtitle="Dewan Pembina" initials="PE" />
            <OrgNode accent="navy" title="Penasihat" subtitle="Dewan Penasihat" initials="PE" />
          </div>

          <OrgLevel label="Pimpinan">
            <OrgNode accent="blue" title="Dr. Yudha Prapantja" subtitle="Ketua Umum" initials="YP" badge="Pimpinan Tertinggi" className="px-8" />
          </OrgLevel>

          <OrgLevel label="Pengurus Inti">
            <OrgNode accent="blue" title="Pengawas" subtitle="Badan Pengawas" initials="PE" />
            <OrgNode accent="blue" title="Ketua 1" subtitle="Ketua Bidang 1" initials="K1" />
            <OrgNode accent="blue" title="Ketua 2" subtitle="Ketua Bidang 2" initials="K2" />
          </OrgLevel>

          <OrgLevel label="Direktorat">
            <OrgNode accent="purple" icon={Handshake} title="Direktorat Kerjasama" subtitle="Lembaga Dalam & Luar Negeri" />
            <OrgNode accent="purple" icon={GraduationCap} title="Direktorat Akademik" subtitle="Pengembangan Kurikulum & Pendidikan" />
            <OrgNode accent="purple" icon={Users} title="Direktorat Sosial" subtitle="Kemasyarakatan & Pemberdayaan" />
          </OrgLevel>

          <OrgLevel label="Sekretariat & Keuangan">
            <OrgNode accent="green" icon={FileText} title="Sekretaris" subtitle="Administrasi & Kesekretariatan" />
            <OrgNode accent="green" icon={Coins} title="Bendahara" subtitle="Pengelolaan Keuangan" />
            <OrgNode accent="green" icon={Laptop} title="Bidang TIK" subtitle="Teknologi Informasi & Komunikasi" />
          </OrgLevel>

          <OrgLevel label="Pelaksana">
            <OrgNode accent="amber" icon={Presentation} title="Tim Pakar / Pengajar" subtitle="Tenaga Pendidik & Ahli Bidang" tags={["Akademisi", "Praktisi", "Peneliti"]} />
          </OrgLevel>
        </div>
      </Section>
    </>
  );
}
