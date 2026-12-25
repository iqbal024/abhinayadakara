"use client";

import { CheckCircle2, ChevronDown, CircleDashed } from "lucide-react";
import { IDENTITY_FIELDS, QUESTIONS, type IdentityKey } from "@/config/lesson-design";
import { cn } from "@/lib/utils";

export const MIN_ANSWER = 10;
export const isAnswered = (v: string) => v.trim().length >= MIN_ANSWER;

type Question = (typeof QUESTIONS)[number];

/** Gulir ke kartu dan fokus ke kolom isian pertamanya. */
export function scrollToCard(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => el.querySelector<HTMLTextAreaElement | HTMLInputElement>("textarea, input")?.focus({ preventScroll: true }), 450);
}

/** Isi kartu yang bisa dibuka/tutup dengan animasi tinggi (grid 0fr → 1fr). */
function Collapsible({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div className="grid transition-[grid-template-rows] duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }} inert={!open}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

type HeaderProps = {
  open: boolean;
  onToggle: () => void;
  done: boolean;
  badge: React.ReactNode;
  eyebrow: string;
  title: string;
  prompt: string;
  hint: string;
  preview?: string;
  tone: "navy" | "purple";
  controls: string;
};

/** Header kartu: kiri judul, kanan pertanyaan. Klik untuk buka/tutup. */
function SheetHeader({ open, onToggle, done, badge, eyebrow, title, prompt, hint, preview, tone, controls }: HeaderProps) {
  return (
    <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={controls} className="group grid w-full cursor-pointer text-left md:grid-cols-[13rem_minmax(0,1fr)]">
      <div
        className={cn(
          "flex items-center text-white transition-all duration-500",
          open ? "gap-4 p-5 md:flex-col md:items-start md:justify-center md:gap-2" : "gap-3 px-5 py-3",
          done ? "bg-emerald-600" : tone === "purple" ? "bg-purple-600" : "bg-navy-900",
        )}
      >
        <span className={cn("flex shrink-0 items-center justify-center rounded-xl font-black transition-all", open ? "size-11 text-lg" : "size-9 text-base", done ? "bg-white/20" : tone === "purple" ? "bg-white/20" : "bg-brand")}>
          {done ? <CheckCircle2 className={open ? "size-6" : "size-5"} /> : badge}
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">{eyebrow}</p>
          <h3 className={cn("font-extrabold leading-tight", open ? "text-lg" : "text-[15px]")}>{title}</h3>
        </div>
      </div>
      <div className={cn("relative flex items-start gap-3 border-t border-slate-100 transition-all md:border-l md:border-t-0", open ? "p-5" : "px-5 py-3 md:items-center", tone === "purple" ? "bg-purple-50/60" : "bg-brand-soft/50")}>
        <div className="min-w-0 flex-1">
          <p className={cn("font-bold leading-snug text-ink", open ? "text-base" : "line-clamp-1 text-sm")}>{prompt}</p>
          {open ? (
            <p className={cn("mt-2 text-xs leading-relaxed", tone === "purple" ? "text-purple-700" : "text-blue-700")}>{hint}</p>
          ) : (
            <p className={cn("mt-0.5 line-clamp-1 text-xs", preview ? "text-slate-500" : "italic text-slate-400")}>{preview || "Belum diisi. Klik untuk menjawab."}</p>
          )}
        </div>
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-200 transition group-hover:text-ink">
          <ChevronDown className={cn("size-4 transition-transform duration-300", open && "rotate-180")} />
        </span>
      </div>
    </button>
  );
}

function cardRing(invalid?: boolean, done?: boolean) {
  return invalid ? "ring-2 ring-red-300" : done ? "ring-emerald-200" : "ring-slate-200";
}

/**
 * Kartu pertanyaan bergaya tabel yang bisa dilipat:
 * ┌──────────────┬───────────────────────────┐
 * │ No + judul   │ Pertanyaan (header)    ⌄  │
 * ├──────────────┴───────────────────────────┤
 * │ Jawaban (tersembunyi saat dilipat)        │
 * └───────────────────────────────────────────┘
 */
export function QuestionSheet({
  question,
  number,
  value,
  onChange,
  open,
  onToggle,
  invalid,
  onNext,
  nextLabel,
}: {
  question: Question;
  number: number;
  value: string;
  onChange: (v: string) => void;
  open: boolean;
  onToggle: () => void;
  invalid?: boolean;
  /** Tutup kartu ini lalu buka & gulir ke kartu berikutnya. */
  onNext?: () => void;
  nextLabel?: string;
}) {
  const done = isAnswered(value);
  const bodyId = `body-${question.key}`;
  return (
    <article
      id={`q-${question.key}`}
      className={cn("scroll-mt-28 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 transition-shadow duration-300 focus-within:shadow-lg", cardRing(invalid, done))}
    >
      <SheetHeader
        open={open}
        onToggle={onToggle}
        done={done}
        badge={number}
        eyebrow={`Pertanyaan ${number}`}
        title={question.title}
        prompt={question.prompt}
        hint={question.hint}
        preview={value.trim()}
        tone="navy"
        controls={bodyId}
      />
      <Collapsible open={open}>
        <div id={bodyId} className="border-t border-slate-100">
          <label className="sr-only" htmlFor={`a-${question.key}`}>Jawaban {question.title}</label>
          <textarea
            id={`a-${question.key}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={question.placeholder}
            rows={5}
            maxLength={5000}
            onKeyDown={(e) => {
              // Ctrl/Cmd + Enter: lipat kartu ini dan lanjut ke pertanyaan berikutnya.
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && onNext && done) {
                e.preventDefault();
                onNext();
              }
            }}
            className="block min-h-36 w-full resize-y border-0 bg-transparent px-5 py-4 text-sm leading-relaxed text-ink placeholder:text-slate-400 focus:outline-none focus:ring-0"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-slate-100 px-5 py-2.5 text-[11px]">
            <span className={cn("flex items-center gap-1.5 font-semibold", done ? "text-emerald-600" : invalid ? "text-red-600" : "text-muted")}>
              {done ? <CheckCircle2 className="size-3.5" /> : <CircleDashed className="size-3.5" />}
              {done ? "Terjawab" : invalid ? `Wajib diisi, minimal ${MIN_ANSWER} karakter` : `Minimal ${MIN_ANSWER} karakter`}
            </span>
            <span className="flex items-center gap-3 text-muted">
              {value.length}/5000
              {done && onNext && (
                <button type="button" onClick={onNext} className="flex cursor-pointer items-center gap-1 rounded-full bg-brand-soft px-3 py-1 font-semibold text-brand transition hover:bg-brand hover:text-white">
                  Simpan &amp; {nextLabel ?? "berikutnya"} <ChevronDown className="size-3.5" />
                </button>
              )}
            </span>
          </div>
        </div>
      </Collapsible>
    </article>
  );
}

/** Kartu identitas dengan pola yang sama (kiri judul, kanan header, bawah isian). */
export function IdentitySheet({
  values,
  onChange,
  open,
  onToggle,
  invalid,
  onNext,
}: {
  values: Record<IdentityKey, string>;
  onChange: (key: IdentityKey, v: string) => void;
  open: boolean;
  onToggle: () => void;
  invalid?: boolean;
  onNext?: () => void;
}) {
  const done = IDENTITY_FIELDS.every((f) => values[f.key].trim());
  const preview = [values.teacherName, values.subject, values.grade, values.topic].filter((v) => v.trim()).join(" · ");
  return (
    <article id="q-identity" className={cn("scroll-mt-28 overflow-hidden rounded-2xl bg-white shadow-sm ring-1", cardRing(invalid, done))}>
      <SheetHeader
        open={open}
        onToggle={onToggle}
        done={done}
        badge="0"
        eyebrow="Persiapan"
        title="Identitas"
        prompt="Untuk kelas dan materi apa rancangan ini dibuat?"
        hint="Data ini dipakai AI Tutor dan tampil di dokumen rencana Anda."
        preview={preview}
        tone="purple"
        controls="body-identity"
      />
      <Collapsible open={open}>
        <div id="body-identity" className="border-t border-slate-100">
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            {IDENTITY_FIELDS.map((f) => (
              <label key={f.key} className="block space-y-1.5">
                <span className="text-xs font-semibold">{f.label} <span className="text-red-500">*</span></span>
                <input
                  value={values[f.key]}
                  maxLength={200}
                  placeholder={f.placeholder}
                  onChange={(e) => onChange(f.key, e.target.value)}
                  className={cn("h-11 w-full rounded-lg border px-3.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20", invalid && !values[f.key].trim() ? "border-red-300" : "border-slate-200")}
                />
              </label>
            ))}
          </div>
          {done && onNext && (
            <div className="flex justify-end border-t border-dashed border-slate-100 px-5 py-2.5">
              <button type="button" onClick={onNext} className="flex cursor-pointer items-center gap-1 rounded-full bg-brand-soft px-3 py-1 text-[11px] font-semibold text-brand transition hover:bg-brand hover:text-white">
                Simpan &amp; mulai pertanyaan 1 <ChevronDown className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      </Collapsible>
    </article>
  );
}
