"use client";

import { useState } from "react";
import { Check, ChevronDown, Info } from "lucide-react";
import { CANVAS_COLUMNS, type CanvasColumnKey } from "@/config/lesson-design";
import type { CanvasState } from "@/lib/lesson-design";
import { cn } from "@/lib/utils";
import { toneClasses } from "./stage-content";

type Props = { canvas: CanvasState; onChange: (canvas: CanvasState) => void; error?: string };

/** Lesson Design Canvas interaktif: 4 kolom, klik judul untuk penjelasan, klik item untuk memilih. */
export function DesignCanvas({ canvas, onChange, error }: Props) {
  const [open, setOpen] = useState<CanvasColumnKey | null>("needs");

  function toggle(key: CanvasColumnKey, option: string, max?: number) {
    const col = canvas[key];
    const has = col.selected.includes(option);
    if (!has && max && col.selected.length >= max) return;
    const selected = has ? col.selected.filter((s) => s !== option) : [...col.selected, option];
    onChange({ ...canvas, [key]: { ...col, selected } });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold">The Lesson Design Canvas</h2>
        <p className="mt-1 text-sm text-muted">
          Template sederhana untuk merancang proyek penelitian tindakan kelas. Klik judul kolom untuk melihat penjelasan, lalu pilih item yang sesuai dengan kelas Anda.
        </p>
        {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {CANVAS_COLUMNS.map((c) => {
          const tone = toneClasses[c.color];
          const col = canvas[c.key];
          const isOpen = open === c.key;
          const full = c.maxSelect !== undefined && col.selected.length >= c.maxSelect;
          return (
            <section key={c.key} className={cn("flex flex-col rounded-2xl bg-white shadow-sm ring-1 ring-transparent transition", isOpen && tone.ring)}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : c.key)}
                aria-expanded={isOpen}
                className="flex cursor-pointer items-start gap-3 rounded-t-2xl p-4 text-left hover:bg-slate-50"
              >
                <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white", tone.solid)}>{c.no}</span>
                <span className="flex-1">
                  <span className="block text-sm font-bold">{c.title}</span>
                  <span className="block text-xs text-muted">{c.question}</span>
                </span>
                <ChevronDown className={cn("mt-1 size-4 text-slate-400 transition", isOpen && "rotate-180")} />
              </button>

              {isOpen && (
                <div className={cn("mx-4 mb-3 animate-dropdown rounded-xl p-3 text-xs", tone.soft)}>
                  <p className="mb-2 flex items-center gap-1.5 font-semibold"><Info className="size-3.5" />Panduan</p>
                  <ul className="mb-2 list-disc space-y-0.5 pl-4">{c.guide.map((g) => <li key={g}>{g}</li>)}</ul>
                  <p className="text-slate-600">{c.detail}</p>
                </div>
              )}

              <div className="flex-1 space-y-2 px-4 pb-3">
                {c.options.map((o) => {
                  const idx = col.selected.indexOf(o);
                  const active = idx !== -1;
                  return (
                    <button
                      key={o}
                      type="button"
                      onClick={() => toggle(c.key, o, c.maxSelect)}
                      disabled={!active && full}
                      aria-pressed={active}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-40",
                        active ? cn("border-transparent font-semibold", tone.soft) : "border-slate-200 hover:border-slate-300 hover:bg-slate-50",
                      )}
                    >
                      <span className={cn("flex size-5 shrink-0 items-center justify-center rounded border text-[10px] font-bold", active ? cn("border-transparent text-white", tone.solid) : "border-slate-300")}>
                        {active && (c.maxSelect ? idx + 1 : <Check className="size-3" />)}
                      </span>
                      {o}
                    </button>
                  );
                })}
                {c.maxSelect && <p className="text-[11px] text-muted">Dipilih {col.selected.length}/{c.maxSelect} prioritas</p>}
              </div>

              <div className="border-t border-slate-100 p-4">
                <label className="block text-[11px] font-semibold text-muted">
                  {c.noteLabel}
                  <textarea
                    value={col.note}
                    maxLength={2000}
                    rows={2}
                    onChange={(e) => onChange({ ...canvas, [c.key]: { ...col, note: e.target.value } })}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  />
                </label>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Ringkasan Canvas (read-only) untuk tahap Aksi. */
export function CanvasSummary({ canvas }: { canvas: CanvasState }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {CANVAS_COLUMNS.map((c) => (
        <div key={c.key} className="rounded-xl border border-slate-100 bg-surface p-3">
          <p className="mb-1 text-xs font-bold">{c.no}. {c.title}</p>
          {canvas[c.key].selected.length ? (
            <ul className="space-y-0.5 text-xs text-slate-600">{canvas[c.key].selected.map((s) => <li key={s}>• {s}</li>)}</ul>
          ) : (
            <p className="text-xs italic text-slate-400">Belum dipilih</p>
          )}
          {canvas[c.key].note && <p className="mt-1 text-xs text-slate-500">{canvas[c.key].note}</p>}
        </div>
      ))}
    </div>
  );
}
