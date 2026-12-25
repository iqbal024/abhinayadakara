"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, Eye, Printer, Trash2 } from "lucide-react";
import { deleteCertificates, issueCertificates } from "@/actions/certificate";
import { Button } from "@/components/ui/button";
import { cn, formatDate } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

export type CertificateRow = {
  id: string;
  number: string | null;
  recipientName: string;
  nip: string | null;
  trainingTitle: string;
  status: "DRAFT" | "ISSUED" | "REVOKED";
  issuedAt: string | null;
  startDate: string;
};

export function CertificateTable({ rows }: { rows: CertificateRow[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const allChecked = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const ids = [...selected];
  const draftIds = rows.filter((r) => selected.has(r.id) && r.status !== "ISSUED").map((r) => r.id);

  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  function run(fn: () => Promise<{ ok: true; message?: string } | { ok: false; error: string }>) {
    startTransition(async () => {
      const res = await fn();
      setNotice(res.ok ? { ok: true, text: res.message ?? "Berhasil." } : { ok: false, text: res.error });
      if (res.ok) setSelected(new Set());
      router.refresh();
    });
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
      <div className={cn("flex flex-wrap items-center gap-3 border-b border-slate-100 px-5 py-3 text-sm", selected.size ? "bg-brand-soft" : "")}>
        <span className="font-semibold">{selected.size ? `${selected.size} dipilih` : `${rows.length} sertifikat`}</span>
        {selected.size > 0 && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="brand" disabled={pending || draftIds.length === 0} onClick={() => run(() => issueCertificates(draftIds))}>
              <BadgeCheck className="size-4" />Terbitkan ({draftIds.length})
            </Button>
            <Button asChild size="sm" variant="ghost" className="border border-slate-200 bg-white">
              <a href={`/dashboard/certificates/print?ids=${ids.join(",")}`} target="_blank" rel="noopener"><Printer className="size-4" />Cetak / PDF</a>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="border border-slate-200 bg-white text-red-600"
              disabled={pending}
              onClick={() => confirm(`Hapus ${selected.size} sertifikat? Sertifikat yang sudah terbit akan dilewati.`) && run(() => deleteCertificates(ids))}
            >
              <Trash2 className="size-4" />Hapus
            </Button>
          </div>
        )}
        {notice && <span className={cn("ml-auto text-xs font-medium", notice.ok ? "text-emerald-600" : "text-red-600")}>{notice.text}</span>}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="w-10 px-5 py-3">
                <input type="checkbox" aria-label="Pilih semua" checked={allChecked} onChange={() => setSelected(allChecked ? new Set() : new Set(rows.map((r) => r.id)))} className="size-4 accent-blue-500" />
              </th>
              <th className="px-3 py-3">Penerima</th>
              <th className="px-3 py-3">Pelatihan</th>
              <th className="px-3 py-3">Nomor</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.id} className={cn("transition hover:bg-slate-50", selected.has(r.id) && "bg-brand-soft/50")}>
                <td className="px-5 py-3">
                  <input type="checkbox" aria-label={`Pilih ${r.recipientName}`} checked={selected.has(r.id)} onChange={() => toggle(r.id)} className="size-4 accent-blue-500" />
                </td>
                <td className="px-3 py-3">
                  <Link href={`/dashboard/certificates/${r.id}`} className="font-semibold hover:text-brand">{r.recipientName}</Link>
                  {r.nip && <p className="text-xs text-muted">NIP {r.nip}</p>}
                </td>
                <td className="max-w-xs px-3 py-3">
                  <p className="line-clamp-2">{r.trainingTitle}</p>
                  <p className="text-xs text-muted">{formatDate(r.startDate)}</p>
                </td>
                <td className="whitespace-nowrap px-3 py-3 font-mono text-xs">{r.number ?? <span className="text-slate-400">—</span>}</td>
                <td className="px-3 py-3"><StatusBadge status={r.status} /></td>
                <td className="px-3 py-3 text-right">
                  <Button asChild size="sm" variant="ghost"><Link href={`/dashboard/certificates/${r.id}`}><Eye className="size-4" />Lihat</Link></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
