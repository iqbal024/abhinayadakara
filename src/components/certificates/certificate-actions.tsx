"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, Ban, Copy, ExternalLink, Pencil, Printer, RotateCcw, Trash2 } from "lucide-react";
import { deleteCertificates, issueCertificates, revokeCertificate } from "@/actions/certificate";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = { id: string; status: "DRAFT" | "ISSUED" | "REVOKED"; verifyUrl: string };

export function CertificateActions({ id, status, verifyUrl }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [revoking, setRevoking] = useState(false);
  const [reason, setReason] = useState("");

  function run(fn: () => Promise<{ ok: true; message?: string } | { ok: false; error: string }>, after?: () => void) {
    startTransition(async () => {
      const res = await fn();
      setNotice(res.ok ? { ok: true, text: res.message ?? "Berhasil." } : { ok: false, text: res.error });
      if (res.ok) after?.();
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {status !== "ISSUED" && (
          <Button variant="brand" disabled={pending} onClick={() => run(() => issueCertificates([id]))}>
            {status === "REVOKED" ? <RotateCcw className="size-4" /> : <BadgeCheck className="size-4" />}
            {status === "REVOKED" ? "Pulihkan (Terbitkan Lagi)" : "Terbitkan"}
          </Button>
        )}
        <Button asChild variant="ghost" className="border border-slate-200 bg-white">
          <a href={`/dashboard/certificates/print?ids=${id}`} target="_blank" rel="noopener"><Printer className="size-4" />Cetak / PDF</a>
        </Button>
        <Button asChild variant="ghost" className="border border-slate-200 bg-white">
          <Link href={`/dashboard/certificates/${id}/edit`}><Pencil className="size-4" />Edit</Link>
        </Button>
        {status === "ISSUED" && (
          <>
            <Button variant="ghost" className="border border-slate-200 bg-white" onClick={() => navigator.clipboard.writeText(verifyUrl).then(() => setNotice({ ok: true, text: "Tautan verifikasi disalin." }))}>
              <Copy className="size-4" />Salin Tautan
            </Button>
            <Button asChild variant="ghost" className="border border-slate-200 bg-white">
              <a href={verifyUrl} target="_blank" rel="noopener"><ExternalLink className="size-4" />Buka Verifikasi</a>
            </Button>
            <Button variant="ghost" className="border border-red-200 bg-white text-red-600" onClick={() => setRevoking((r) => !r)}>
              <Ban className="size-4" />Cabut
            </Button>
          </>
        )}
        {status !== "ISSUED" && (
          <Button
            variant="ghost"
            className="border border-red-200 bg-white text-red-600"
            disabled={pending}
            onClick={() => confirm("Hapus sertifikat ini secara permanen?") && run(() => deleteCertificates([id]), () => router.push("/dashboard/certificates"))}
          >
            <Trash2 className="size-4" />Hapus
          </Button>
        )}
      </div>

      {revoking && status === "ISSUED" && (
        <div className="animate-dropdown space-y-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-800">Sertifikat yang dicabut akan tampil <strong>tidak berlaku</strong> saat QR dipindai. Nomornya tetap tercatat dan bisa dipulihkan.</p>
          <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="Alasan pencabutan (opsional, tampil di halaman verifikasi)" className="h-10 w-full rounded-lg border border-red-200 bg-white px-3 text-sm" />
          <Button variant="danger" size="sm" disabled={pending} onClick={() => run(() => revokeCertificate(id, reason), () => setRevoking(false))}>Konfirmasi Cabut</Button>
        </div>
      )}

      {notice && <p role="status" className={cn("text-sm", notice.ok ? "text-emerald-600" : "text-red-600")}>{notice.text}</p>}
    </div>
  );
}
