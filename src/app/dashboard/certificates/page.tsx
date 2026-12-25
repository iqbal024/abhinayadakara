import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Plus, ScanLine, Search } from "lucide-react";
import { CertificateTable } from "@/components/certificates/certificate-table";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Sertifikat" };

const tabs = [
  { key: "", label: "Semua" },
  { key: "DRAFT", label: "Draf" },
  { key: "ISSUED", label: "Terbit" },
  { key: "REVOKED", label: "Dicabut" },
] as const;

const PAGE_SIZE = 200;

export default async function CertificatesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q = "", status = "" } = await searchParams;
  const query = q.trim().slice(0, 100);
  const statusFilter = tabs.some((t) => t.key === status && t.key) ? (status as "DRAFT" | "ISSUED" | "REVOKED") : undefined;

  const where: Prisma.CertificateWhereInput = {
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(query
      ? {
          OR: [
            { recipientName: { contains: query, mode: "insensitive" } },
            { number: { contains: query, mode: "insensitive" } },
            { trainingTitle: { contains: query, mode: "insensitive" } },
            { nip: { contains: query } },
          ],
        }
      : {}),
  };

  const [rows, counts] = await Promise.all([
    prisma.certificate.findMany({ where, orderBy: [{ createdAt: "desc" }, { recipientName: "asc" }], take: PAGE_SIZE }),
    prisma.certificate.groupBy({ by: ["status"], _count: true }),
  ]);
  const count = (s?: string) => (s ? counts.find((c) => c.status === s)?._count ?? 0 : counts.reduce((a, c) => a + c._count, 0));
  const href = (s: string) => `/dashboard/certificates?${new URLSearchParams({ ...(query ? { q: query } : {}), ...(s ? { status: s } : {}) })}`;

  return (
    <>
      <DashboardPageHeader
        title="Sertifikat"
        description="Buat, terbitkan, cetak, dan cabut sertifikat pelatihan. Setiap sertifikat terbit punya QR verifikasi."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="ghost" className="border border-slate-200 bg-white"><Link href="/verify" target="_blank"><ScanLine className="size-4" />Halaman Verifikasi</Link></Button>
            <Button asChild><Link href="/dashboard/certificates/new"><Plus className="size-4" />Sertifikat Baru</Link></Button>
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap gap-1 rounded-xl bg-white p-1 shadow-sm">
          {tabs.map((t) => (
            <Link key={t.key} href={href(t.key)} className={cn("rounded-lg px-3.5 py-2 text-sm font-semibold transition", (statusFilter ?? "") === t.key ? "bg-navy-900 text-white" : "text-muted hover:text-ink")}>
              {t.label} <span className="ml-1 text-xs opacity-70">{count(t.key)}</span>
            </Link>
          ))}
        </nav>
        <form className="relative w-full max-w-xs">
          {statusFilter && <input type="hidden" name="status" value={statusFilter} />}
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input name="q" defaultValue={query} placeholder="Cari nama, nomor, pelatihan, NIP" className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
        </form>
      </div>

      {rows.length === 0 ? (
        <EmptyState title={query || statusFilter ? "Tidak ada sertifikat yang cocok" : "Belum ada sertifikat"} description="Klik “Sertifikat Baru” untuk membuat satu atau banyak sertifikat sekaligus." />
      ) : (
        <>
          <CertificateTable
            rows={rows.map((r) => ({
              id: r.id,
              number: r.number,
              recipientName: r.recipientName,
              nip: r.nip,
              trainingTitle: r.trainingTitle,
              status: r.status,
              issuedAt: r.issuedAt?.toISOString() ?? null,
              startDate: r.startDate.toISOString(),
            }))}
          />
          {rows.length === PAGE_SIZE && <p className="mt-3 text-xs text-muted">Menampilkan {PAGE_SIZE} terbaru. Gunakan pencarian untuk mempersempit.</p>}
        </>
      )}
    </>
  );
}
