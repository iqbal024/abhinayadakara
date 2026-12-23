import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { FeatureGrid } from "@/components/cards/feature-grid";
import { Reveal } from "@/components/ui/reveal";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { featuredMentor, mentorDuties, mentors } from "@/config/content";

export const metadata: Metadata = { title: "Profil Pembina" };

export default function MentorProfilePage() {
  return (
    <>
      <PageHero breadcrumb="Profil Pembina" title="Profil" highlight="Pembina" description="Dewan pembina Yayasan Abhinaya Dakara Indonesia yang terdiri dari para akademisi dan profesional berpengalaman di bidang pendidikan." />

      <Section>
        <SectionHeading align="center" eyebrow="Dewan Pembina" title="Pengurus Dewan Pembina" description="Para akademisi dan profesional yang memberikan arahan strategis bagi yayasan" />

        <Reveal direction="zoom"><article className="grid overflow-hidden rounded-2xl border border-slate-100 bg-surface md:grid-cols-[2fr_3fr]">
          <div className="flex items-center justify-center bg-navy-900 p-10">
            <Avatar name={featuredMentor.name} src={featuredMentor.photo} size="xl" className="size-40 text-5xl ring-4 ring-white" />
          </div>
          <div className="p-8">
            <h3 className="text-2xl font-bold">{featuredMentor.name}</h3>
            <p className="mb-4 text-sm font-medium text-brand">{featuredMentor.role}</p>
            <div className="mb-5 flex flex-wrap gap-2">
              {featuredMentor.tags.map((t) => <Badge key={t} tone="outline">{t}</Badge>)}
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-slate-600">
              {featuredMentor.bio.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
            </div>
            <dl className="mt-6 flex flex-wrap gap-8 border-t border-slate-200 pt-5">
              {featuredMentor.facts.map((f) => (
                <div key={f.label}>
                  <dt className="text-[10px] font-semibold uppercase text-muted">{f.label}</dt>
                  <dd className="text-sm font-bold">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article></Reveal>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {mentors.map((m, i) => (
            <Reveal key={m.name} delay={i * 120}>
            <article className="flex gap-5 rounded-2xl border border-slate-100 bg-surface p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
              <Avatar name={m.name} src={m.photo} size="lg" className="shrink-0" />
              <div>
                <h3 className="text-base font-bold">{m.name}</h3>
                <p className="mb-2 text-xs font-medium text-brand">{m.role}</p>
                <div className="mb-2 flex flex-wrap gap-1.5">{m.tags.map((t) => <Badge key={t} tone="outline">{t}</Badge>)}</div>
                <p className="text-xs leading-relaxed text-muted">{m.bio}</p>
              </div>
            </article>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeading align="center" eyebrow="Peran & Fungsi" title="Tugas & Tanggung Jawab" description="Peran strategis dewan pembina dalam pengembangan yayasan" />
        <FeatureGrid items={mentorDuties} columns={3} />
      </Section>
    </>
  );
}
