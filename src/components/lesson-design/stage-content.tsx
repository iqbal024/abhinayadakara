import { Blocks, BrainCircuit, Filter, GitBranch, ListOrdered, Puzzle, Target, Waypoints } from "lucide-react";
import { CT_INTRO, CT_PILLARS, LEARNING_OBJECTIVES } from "@/config/lesson-design";
import { cn } from "@/lib/utils";

const pillarIcons = { decomposition: Puzzle, pattern: Waypoints, abstraction: Filter, algorithm: ListOrdered } as const;

export const toneClasses = {
  blue: { soft: "bg-blue-50 text-blue-600", ring: "ring-blue-200", solid: "bg-blue-500", border: "border-blue-200" },
  purple: { soft: "bg-purple-50 text-purple-600", ring: "ring-purple-200", solid: "bg-purple-500", border: "border-purple-200" },
  amber: { soft: "bg-amber-50 text-amber-600", ring: "ring-amber-200", solid: "bg-amber-500", border: "border-amber-200" },
  green: { soft: "bg-emerald-50 text-emerald-600", ring: "ring-emerald-200", solid: "bg-emerald-500", border: "border-emerald-200" },
} as const;

/** Tahap 1: tujuan, pengantar CT, kaitan dengan kelas. */
export function StageIntro() {
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-navy-900 p-8 text-white">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-brand/30 blur-3xl" />
        <div className="absolute -bottom-16 right-24 size-40 rounded-full bg-purple-500/30 blur-3xl" />
        <div className="relative max-w-2xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-blue-300">Pelatihan Guru &amp; Tenaga Kependidikan</p>
          <h2 className="text-2xl font-extrabold md:text-3xl">Merancang Pembelajaran dengan Computational Thinking</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{CT_INTRO.body}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 font-bold"><Target className="size-5 text-brand" />Tujuan Pembelajaran</h3>
          <ol className="space-y-3">
            {LEARNING_OBJECTIVES.map((o, i) => (
              <li key={o} className="flex gap-3 text-sm text-slate-700">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">{i + 1}</span>
                {o}
              </li>
            ))}
          </ol>
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 font-bold"><BrainCircuit className="size-5 text-purple-500" />CT di Kelas Anda</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {CT_INTRO.classroom.map((c) => (
              <div key={c.title} className="rounded-xl border border-slate-100 bg-surface p-4">
                <p className="text-sm font-semibold">{c.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{c.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h3 className="mb-4 flex items-center gap-2 font-bold"><GitBranch className="size-5 text-emerald-500" />Alur Pelatihan</h3>
        <ol className="flex flex-wrap items-center gap-2 text-xs font-medium">
          {["Lihat gambaran materi", "Pelajari 4 pilar CT", "Pelajari Lesson Design Canvas", "Jawab pertanyaan bertahap", "Diskusi dengan AI Tutor", "Susun rencana aksi", "Evaluasi & simpan hasil", "Selesaikan pelatihan"].map((s, i, arr) => (
            <li key={s} className="flex items-center gap-2">
              <span className="rounded-full bg-brand-soft px-3 py-1.5 text-brand">{s}</span>
              {i < arr.length - 1 && <span className="text-slate-300">→</span>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/** Tahap 2: empat pilar CT. */
export function StageConcepts() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold"><Blocks className="size-5 text-brand" />Empat Pilar Computational Thinking</h2>
        <p className="mt-1 text-sm text-muted">Keempat pilar dipakai bersama. Anda akan menerapkannya satu per satu pada rancangan pembelajaran Anda.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {CT_PILLARS.map((p, i) => {
          const Icon = pillarIcons[p.key];
          const tone = toneClasses[p.color];
          return (
            <article key={p.key} className="group rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-4 flex items-center gap-3">
                <span className={cn("flex size-12 items-center justify-center rounded-xl", tone.soft)}><Icon className="size-6" /></span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Pilar {i + 1} · {p.subtitle}</p>
                  <h3 className="text-lg font-bold">{p.title}</h3>
                </div>
              </div>
              <p className="text-sm text-slate-700">{p.summary}</p>
              <div className={cn("mt-4 rounded-xl border border-dashed p-4", tone.border)}>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Contoh di kelas</p>
                <p className="text-sm text-slate-700">{p.example}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
