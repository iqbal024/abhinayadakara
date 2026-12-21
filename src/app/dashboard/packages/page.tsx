import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PackageRowActions } from "@/components/dashboard/package-row-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Paket Pelatihan" };

export default async function PackagesPage() {
  const packages = await prisma.trainingPackage.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: { _count: { select: { reviews: true } } },
  });

  return (
    <>
      <DashboardPageHeader
        title="Paket Pelatihan"
        description="Kelola paket yang tampil di halaman Pelatihan."
        action={<Button asChild><Link href="/dashboard/packages/new"><Plus className="size-4" />Paket Baru</Link></Button>}
      />
      {packages.length === 0 ? (
        <EmptyState title="Belum ada paket" description="Klik “Paket Baru” untuk menambahkan paket pelatihan." />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-muted">
              <tr><th className="p-4">Urutan</th><th className="p-4">Nama</th><th className="p-4">Harga</th><th className="p-4">Fasilitas</th><th className="p-4">Ulasan</th><th className="p-4">Status</th><th className="p-4" /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {packages.map((p) => (
                <tr key={p.id}>
                  <td className="p-4 text-muted">{p.sortOrder}</td>
                  <td className="max-w-xs truncate p-4 font-semibold">
                    {p.name} {p.highlighted && <Badge tone="amber" className="ml-1">Terpopuler</Badge>}
                  </td>
                  <td className="p-4">{p.price === null ? "Hubungi Kami" : `${formatRupiah(p.price)}${p.priceUnit ? ` ${p.priceUnit}` : ""}`}</td>
                  <td className="p-4">{p.features.length}</td>
                  <td className="p-4">{p._count.reviews}</td>
                  <td className="p-4"><Badge tone={p.published ? "green" : "slate"}>{p.published ? "Tampil" : "Disembunyikan"}</Badge></td>
                  <td className="p-4"><PackageRowActions id={p.id} published={p.published} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
