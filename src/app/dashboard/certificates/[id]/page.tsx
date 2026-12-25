import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CertificateActions } from "@/components/certificates/certificate-actions";
import { CertificateView } from "@/components/certificates/certificate-view";
import { StatusBadge } from "@/components/certificates/status-badge";
import { getVerifyUrl, qrSvg } from "@/lib/certificate";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail Sertifikat" };

export default async function CertificateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cert = await prisma.certificate.findUnique({ where: { id }, include: { package: { select: { name: true } }, createdBy: { select: { name: true } } } });
  if (!cert) notFound();
  const verifyUrl = await getVerifyUrl(cert.code);
  const qr = await qrSvg(verifyUrl);

  const info = [
    ["Nomor", cert.number ?? "Belum diterbitkan"],
    ["Kode verifikasi", cert.code],
    ["Paket", cert.package?.name ?? "—"],
    ["Dibuat", `${formatDate(cert.createdAt)}${cert.createdBy ? ` oleh ${cert.createdBy.name}` : ""}`],
    ["Diterbitkan", cert.issuedAt ? formatDate(cert.issuedAt) : "—"],
    ...(cert.status === "REVOKED" ? [["Dicabut", `${formatDate(cert.revokedAt)}${cert.revokedReason ? ` · ${cert.revokedReason}` : ""}`]] : []),
  ];

  return (
    <>
      <Link href="/dashboard/certificates" className="mb-4 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"><ArrowLeft className="size-3" />Semua sertifikat</Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2"><h1 className="text-2xl font-extrabold">{cert.recipientName}</h1><StatusBadge status={cert.status} /></div>
          <p className="mt-1 text-sm text-muted">{cert.trainingTitle}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <div className="overflow-hidden rounded-xl shadow-lg ring-1 ring-slate-200">
            <CertificateView data={cert} qrSvg={qr} />
          </div>
          <CertificateActions id={cert.id} status={cert.status} verifyUrl={verifyUrl} />
        </div>
        <aside className="h-fit rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-bold">Informasi</h2>
          <dl className="space-y-3 text-sm">
            {info.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{k}</dt>
                <dd className="break-all font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          {cert.status === "DRAFT" && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">Draf belum bisa diverifikasi publik. Terbitkan agar QR aktif dan nomor resmi diberikan.</p>}
        </aside>
      </div>
    </>
  );
}
