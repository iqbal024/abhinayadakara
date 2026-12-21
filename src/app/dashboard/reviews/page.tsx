import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { ReviewRowActions } from "@/components/dashboard/review-row-actions";
import { Stars } from "@/components/sections/reviews-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Ulasan" };

export default async function ReviewsPage() {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    include: { package: { select: { name: true } } },
  });

  return (
    <>
      <DashboardPageHeader
        title="Ulasan"
        description="Kelola ulasan peserta yang tampil di halaman Pelatihan."
        action={<Button asChild><Link href="/dashboard/reviews/new"><Plus className="size-4" />Ulasan Baru</Link></Button>}
      />
      {reviews.length === 0 ? (
        <EmptyState title="Belum ada ulasan" description="Klik “Ulasan Baru” untuk menambahkan ulasan peserta." />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-muted">
              <tr><th className="p-4">Pengulas</th><th className="p-4">Ulasan</th><th className="p-4">Rating</th><th className="p-4">Paket</th><th className="p-4">Status</th><th className="p-4">Tanggal</th><th className="p-4" /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td className="p-4 font-semibold">{r.name}{r.role && <span className="block text-xs font-normal text-muted">{r.role}</span>}</td>
                  <td className="max-w-xs truncate p-4 text-slate-600">{r.content}</td>
                  <td className="p-4"><Stars value={r.rating} /></td>
                  <td className="p-4">{r.package?.name ?? "-"}</td>
                  <td className="p-4"><Badge tone={r.published ? "green" : "slate"}>{r.published ? "Tampil" : "Disembunyikan"}</Badge></td>
                  <td className="p-4 text-muted">{formatDate(r.createdAt)}</td>
                  <td className="p-4"><ReviewRowActions id={r.id} published={r.published} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
