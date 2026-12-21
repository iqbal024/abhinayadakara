"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Download, Pencil, Save, Trophy, X } from "lucide-react";
import { completeLessonDesign, saveLessonPlan } from "@/actions/lesson-design";
import { Button } from "@/components/ui/button";
import { PLAN_SECTIONS, type LessonPlan } from "@/lib/lesson-design";
import { cn, formatDate } from "@/lib/utils";

/** Tampilan dokumen (dipakai juga di halaman cetak/PDF). */
export function PlanView({ plan }: { plan: LessonPlan }) {
  return (
    <div className="space-y-6">
      {PLAN_SECTIONS.map((s) => {
        const values = plan[s.key] as Record<string, string>;
        return (
          <section key={s.key} className="break-inside-avoid">
            <h3 className="mb-3 flex items-center gap-2 border-b border-slate-200 pb-2 font-bold">
              <span className="flex size-7 items-center justify-center rounded-lg bg-navy-900 text-xs text-white print:border print:border-slate-400 print:bg-white print:text-ink">{s.letter}</span>
              {s.title}
            </h3>
            <dl className={cn("grid gap-x-6 gap-y-3", s.key === "identitas" && "sm:grid-cols-2")}>
              {s.fields.map((f) => (
                <div key={f.key}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{f.label}</dt>
                  <dd className="mt-0.5 whitespace-pre-line text-sm text-slate-800">{values[f.key] || "-"}</dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
    </div>
  );
}

type Props = {
  plan: LessonPlan;
  planUpdatedAt: string | null;
  completed: boolean;
  completedAt: string | null;
  onPlanChange: (plan: LessonPlan) => void;
  onCompleted: () => void;
  onBackToTutor: () => void;
};

export function PlanDocument({ plan, planUpdatedAt, completed, completedAt, onPlanChange, onCompleted, onBackToTutor }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(plan);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function setField(section: keyof LessonPlan, key: string, value: string) {
    setDraft((d) => ({ ...d, [section]: { ...d[section], [key]: value } }));
  }

  function save() {
    startTransition(async () => {
      const res = await saveLessonPlan(editing ? draft : plan);
      if (res.ok) {
        onPlanChange(res.plan);
        setDraft(res.plan);
        setEditing(false);
        setNotice({ ok: true, text: "Hasil tersimpan." });
      } else setNotice({ ok: false, text: res.error });
    });
  }

  function complete() {
    if (editing) return setNotice({ ok: false, text: "Simpan perubahan terlebih dahulu." });
    startTransition(async () => {
      const res = await completeLessonDesign();
      if (res.ok) onCompleted();
      else setNotice({ ok: false, text: res.error });
    });
  }

  return (
    <div className="space-y-5">
      {completed && (
        <div className="flex animate-fade-up items-center gap-4 rounded-2xl bg-emerald-50 p-5 text-emerald-800">
          <Trophy className="size-8 shrink-0" />
          <div>
            <p className="font-bold">Pelatihan selesai!</p>
            <p className="text-sm">Diselesaikan pada {formatDate(completedAt)}. Anda tetap dapat mengedit dan mengunduh rencana ini.</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">Hasil Diskusi AI Tutor</p>
            <h2 className="text-xl font-extrabold">Rencana Aksi &amp; Evaluasi Pembelajaran</h2>
            {planUpdatedAt && <p className="mt-1 text-xs text-muted">Terakhir diperbarui {formatDate(planUpdatedAt)}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {editing ? (
              <Button variant="ghost" size="sm" className="border border-slate-200" onClick={() => { setDraft(plan); setEditing(false); }}>
                <X className="size-4" />Batal
              </Button>
            ) : (
              <Button variant="ghost" size="sm" className="border border-slate-200" onClick={() => { setDraft(plan); setEditing(true); setNotice(null); }}>
                <Pencil className="size-4" />Edit Rencana
              </Button>
            )}
            <Button variant="brand" size="sm" onClick={save} disabled={pending}>
              <Save className="size-4" />{pending ? "Menyimpan..." : "Simpan Hasil"}
            </Button>
            <Button asChild variant="ghost" size="sm" className="border border-slate-200">
              <a href="/dashboard/lesson-design/print" target="_blank" rel="noopener">
                <Download className="size-4" />Unduh PDF
              </a>
            </Button>
          </div>
        </div>

        {notice && <p role="status" className={cn("mb-5 rounded-lg px-4 py-2.5 text-sm", notice.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700")}>{notice.text}</p>}

        {editing ? (
          <div className="space-y-6">
            {PLAN_SECTIONS.map((s) => (
              <fieldset key={s.key} className="space-y-3">
                <legend className="mb-2 font-bold">{s.letter}. {s.title}</legend>
                <div className={cn("grid gap-3", s.key === "identitas" && "sm:grid-cols-2")}>
                  {s.fields.map((f) => {
                    const value = (draft[s.key] as Record<string, string>)[f.key] ?? "";
                    const cls = "w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
                    return (
                      <label key={f.key} className="block text-xs font-semibold">
                        {f.label}
                        {f.multiline ? (
                          <textarea value={value} rows={4} maxLength={4000} onChange={(e) => setField(s.key, f.key, e.target.value)} className={cn(cls, "mt-1 py-2 font-normal")} />
                        ) : (
                          <input value={value} maxLength={200} onChange={(e) => setField(s.key, f.key, e.target.value)} className={cn(cls, "mt-1 h-10 font-normal")} />
                        )}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        ) : (
          <PlanView plan={plan} />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" className="border border-slate-200 bg-white" onClick={onBackToTutor}>Kembali ke AI Tutor</Button>
        {!completed && (
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={complete} disabled={pending}>
            <CheckCircle2 className="size-4" />Selesaikan Pelatihan
          </Button>
        )}
      </div>
    </div>
  );
}
