import type { Metadata } from "next";
import Link from "next/link";
import { PlanView } from "@/components/lesson-design/plan-document";
import { EmptyState } from "@/components/ui/empty-state";
import { loadLessonDesign } from "@/lib/lesson-design-data";
import { requireUser } from "@/lib/session";
import { formatDate } from "@/lib/utils";
import { PrintButton } from "./print-button";

export const metadata: Metadata = { title: "Rencana Aksi & Evaluasi" };

export default async function LessonPlanPrintPage() {
  const user = await requireUser();
  const data = await loadLessonDesign(user.id);

  if (!data.plan) {
    return (
      <div className="space-y-4">
        <EmptyState title="Dokumen rencana belum tersedia" description="Selesaikan diskusi dengan AI Tutor lalu susun dokumen rencana." />
        <Link href="/dashboard/lesson-design" className="text-sm font-semibold text-brand">Kembali ke pelatihan</Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow-sm print:max-w-none print:rounded-none print:p-0 print:shadow-none">
      <div className="mb-6 flex items-start justify-between gap-4 border-b-2 border-navy-900 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">Pelatihan Computational Thinking · Lesson Design Canvas</p>
          <h1 className="text-2xl font-extrabold">Rencana Aksi &amp; Evaluasi Pembelajaran</h1>
          <p className="mt-1 text-xs text-muted">
            Disusun dari diskusi dengan AI Tutor · {formatDate(data.planUpdatedAt)}
            {data.completed && ` · Pelatihan selesai ${formatDate(data.completedAt)}`}
          </p>
        </div>
        <PrintButton />
      </div>
      <PlanView plan={data.plan} />
    </article>
  );
}
