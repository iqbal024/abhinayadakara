import type { Metadata } from "next";
import { Flag, GraduationCap, Handshake, Landmark, Users } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { PersonCard } from "@/components/cards/person-card";
import { Reveal } from "@/components/ui/reveal";
import { Avatar } from "@/components/ui/avatar";
import { IconBox } from "@/components/ui/icon-box";
import { legalInfo, managers, missions, teachers, timeline, values, vision } from "@/config/content";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Tentang Kami" };

const timelineIcons = [Flag, GraduationCap, Handshake, Users];

export default function AboutPage() {
  return (
    <>
      <PageHero breadcrumb="Tentang Kami" title="Tentang" highlight="Kami" description={siteConfig.description} />

      <Section id="visi-misi">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal direction="left">
            <SectionHeading eyebrow="Visi & Misi" title="Visi Kami" className="mb-6" />
            <blockquote className="font-serif text-lg italic leading-relaxed text-slate-600">“{vision}”</blockquote>
            <h3 className="mt-8 mb-4 text-sm font-bold">Misi Kami</h3>
            <ul className="space-y-4">
              {missions.map((m) => (
                <li key={m.title} className="flex gap-3">
                  <IconBox icon={m.icon} tone={m.tone} size="sm" />
                  <div>
                    <p className="text-sm font-bold">{m.title}</p>
                    <p className="text-xs text-muted">{m.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal direction="right"><aside className="h-fit rounded-2xl bg-surface p-6">
            <h3 className="mb-5 text-sm font-bold">Nilai-Nilai Kami</h3>
            <ul className="space-y-5">
              {values.map((v) => (
                <li key={v.title} className="flex items-center gap-4">
                  <IconBox icon={v.icon} tone={v.tone} />
                  <div>
                    <p className="text-sm font-bold">{v.title}</p>
                    <p className="text-xs text-muted">{v.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </aside></Reveal>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeading eyebrow="Perjalanan Kami" title="Sejarah & Legalitas" description="Perjalanan dan landasan hukum Yayasan Abhinaya Dakara Indonesia" />
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-4 text-sm leading-relaxed text-muted">
            <p>
              <strong className="text-ink">Yayasan Abhinaya Dakara Indonesia</strong>, berdiri pada tahun 2024, didirikan oleh Forum Doktor Alumni Sekolah Pascasarjana Program Studi Manajemen Pendidikan Islam Universitas Muhammadiyah Jakarta, dengan tujuan <em>“turut mencerdaskan kehidupan bangsa, mewujudkan kesejahteraan sosial, dan menyebarluaskan ilmu pengetahuan dan teknologi, seni, budaya, pengembangan dan pemberdayaan Sumber Daya Manusia (SDM) berkepribadian serta berakhlak mulia sesuai dengan bidangnya masing-masing”.</em>
            </p>
            <p>Penyelenggaraan pendidikan yang berkualitas menjadi harapan masyarakat, guna terciptanya SDM yang berdaya saing global, berakhlak mulia dan menguasai teknologi.</p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              {timeline.map((t, i) => {
                const Icon = timelineIcons[i];
                return (
                  <div key={t.label} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-3">
                    <IconBox icon={Icon} tone="blue" size="sm" />
                    <div><p className="text-xs font-bold text-ink">{t.year}</p><p className="text-[10px]">{t.label}</p></div>
                  </div>
                );
              })}
            </div>
          </div>
          <aside className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3"><IconBox icon={Landmark} tone="blue" /><h3 className="text-sm font-bold">Legalitas Yayasan</h3></div>
            <dl className="divide-y divide-slate-100">
              {legalInfo.map((item) => (
                <div key={item.label} className="py-3">
                  <dt className="text-[10px] text-muted">{item.label}</dt>
                  <dd className="text-sm font-bold">{item.value}</dd>
                  {item.note && <dd className="text-[10px] text-muted">{item.note}</dd>}
                </div>
              ))}
            </dl>
            <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
              Status Terdaftar Resmi
              <span className="block text-[10px] font-normal">Telah terdaftar di Kementerian Hukum dan HAM RI</span>
            </p>
          </aside>
        </div>
      </Section>

      <Section id="struktur">
        <SectionHeading eyebrow="Struktur" title="Struktur Organisasi" description="Susunan kepengurusan Yayasan Abhinaya Dakara Indonesia" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {managers.map((p, i) => <Reveal key={p.name} delay={i * 90}><PersonCard {...p} /></Reveal>)}
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeading eyebrow="Tim Pakar" title="Tim Pakar & Pengajar" description="Didukung oleh akademisi dan praktisi berpengalaman dari berbagai bidang" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teachers.slice(0, 6).map((t, i) => (
            <Reveal key={t.name} delay={i * 70}>
            <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-4 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
              <Avatar name={t.name} />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{t.name}</p>
                <p className="text-xs font-medium text-brand">{t.field}</p>
                <p className="text-[11px] text-muted">{t.institution}</p>
              </div>
            </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
