import Link from "next/link";
import { ArrowRight, BrainCircuit, Eye, Inbox, Newspaper, FileText } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { IconBox } from "@/components/ui/icon-box";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function DashboardPage() {
  const user = await requireUser();
  const [total, published, unread, views, training] = await Promise.all([
    prisma.post.count(),
    prisma.post.count({ where: { published: true } }),
    prisma.message.count({ where: { read: false } }),
    prisma.post.aggregate({ _sum: { views: true } }),
    prisma.lessonDesign.findUnique({ where: { userId: user.id }, select: { status: true, stage: true } }),
  ]);
  const trainingLabel = training?.status === "COMPLETED" ? "Selesai — lihat rencana Anda" : training ? "Lanjutkan dari progres terakhir" : "Mulai pelatihan";

  const stats = [
    { label: "Total Artikel", value: total, icon: Newspaper, tone: "blue" },
    { label: "Dipublikasikan", value: published, icon: FileText, tone: "green" },
    { label: "Pesan Belum Dibaca", value: unread, icon: Inbox, tone: "amber" },
    { label: "Total Dilihat", value: views._sum.views ?? 0, icon: Eye, tone: "purple" },
  ] as const;

  return (
    <>
      <DashboardPageHeader title="Ringkasan" description="Gambaran singkat konten website." />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon, tone }) => (
          <div key={label} className="flex items-center gap-4 rounded-2xl bg-white p-6 shadow-sm">
            <IconBox icon={icon} tone={tone} size="lg" />
            <div><p className="text-2xl font-extrabold">{value}</p><p className="text-xs text-muted">{label}</p></div>
          </div>
        ))}
      </div>
      <Link href="/dashboard/lesson-design" className="mt-6 flex items-center gap-4 rounded-2xl bg-navy-900 p-6 text-white shadow-sm transition hover:-translate-y-0.5">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-purple-500"><BrainCircuit className="size-6" /></span>
        <div className="flex-1">
          <p className="font-bold">Pelatihan Computational Thinking</p>
          <p className="text-sm text-slate-300">Rancang pembelajaran + AI Tutor · {trainingLabel}</p>
        </div>
        <ArrowRight className="size-5" />
      </Link>
    </>
  );
}
