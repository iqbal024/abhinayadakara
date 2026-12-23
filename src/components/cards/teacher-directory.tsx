"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { teacherCategories, teachers, type TeacherCategory } from "@/config/content";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/layout/section-heading";
import { cn } from "@/lib/utils";
import { TeacherCard } from "./teacher-card";

type Filter = "Semua" | TeacherCategory;
const filters: Filter[] = ["Semua", ...teacherCategories];

export function TeacherDirectory() {
  const [active, setActive] = useState<Filter>("Semua");
  const visible = active === "Semua" ? teachers : teachers.filter((t) => t.category === active);

  return (
    <>
      <div className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-4 lg:px-8">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Filter:</span>
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setActive(f)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors",
                active === f ? "border-brand bg-brand text-white" : "border-slate-200 text-slate-500 hover:border-brand hover:text-brand",
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <SectionHeading align="center" eyebrow="Tenaga Pendidik" title="Tim Pengajar & Pakar" description="Para ahli dan tenaga pendidik yang berkompeten di bidangnya masing-masing" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((t, i) => <Reveal key={t.name} delay={(i % 3) * 90}><TeacherCard {...t} /></Reveal>)}
        </div>
        <p className="mx-auto mt-10 flex w-fit items-center gap-2 rounded-full border border-slate-200 px-5 py-2 text-xs text-muted">
          <Check className="size-3.5" />Semua Dimuat
        </p>
      </div>
    </>
  );
}
