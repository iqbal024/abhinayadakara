import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, CircleAlert, Printer, ScanLine, ShieldX } from "lucide-react";
import { CertificateView } from "@/components/certificates/certificate-view";
import { CertificatePrintStyles } from "@/components/certificates/print-toolbar";
import { PrintButton } from "@/components/certificates/print-button";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { formatDateRange, getVerifyUrl, maskNip, qrSvg } from "@/lib/certificate";
import { prisma } from "@/lib/prisma";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hasil Verifikasi Sertifikat", robots: { index: false, follow: false } };

export default async function VerifyResultPage({ params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = raw.toUpperCase().slice(0, 32);
  const found = /^[A-Z0-9]+$/.test(code) ? await prisma.certificate.findUnique({ where: { code } }) : null;
  // Draf diperlakukan seperti tidak ada: belum resmi.
  const cert = found && found.status !== "DRAFT" ? found : null;
  const valid = cert?.status === "ISSUED";
  const qr = cert ? await qrSvg(await getVerifyUrl(cert.code)) : "";

  return (
    <>
      <CertificatePrintStyles />
      <section className={cn("relative overflow-hidden py-14 text-white print:hidden", valid ? "bg-gradient-to-br from-emerald-700 via-emerald-800 to-navy-900" : "bg-gradient-to-br from-red-700 via-red-900 to-navy-900")}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.12),transparent_50%)]" />
        <Container className="relative flex flex-col items-center text-center">
          <span className="animate-fade-up flex size-20 items-center justify-center rounded-full bg-white/15 ring-8 ring-white/10">
            {valid ? <BadgeCheck className="size-11" /> : cert ? <CircleAlert className="size-11" /> : <ShieldX className="size-11" />}
          </span>
          <h1 className="animate-fade-up mt-5 text-3xl font-extrabold [animation-delay:100ms] md:text-4xl">
            {valid ? "Sertifikat Terverifikasi" : cert ? "Sertifikat Tidak Berlaku" : "Sertifikat Tidak Ditemukan"}
          </h1>
          <p className="animate-fade-up mt-3 max-w-xl text-sm text-white/80 [animation-delay:200ms]">
            {valid
              ? "Sertifikat ini asli dan terdaftar resmi di Yayasan Abhinaya Dakara Indonesia."
              : cert
                ? `Sertifikat ini telah dicabut oleh penerbit${cert.revokedAt ? ` pada ${formatDate(cert.revokedAt)}` : ""}.${cert.revokedReason ? ` Alasan: ${cert.revokedReason}` : ""}`
                : "Kode verifikasi tidak terdaftar. Sertifikat kemungkinan tidak sah atau QR rusak. Hubungi kami bila Anda yakin ini keliru."}
          </p>
        </Container>
      </section>

      {cert && (
        <Container className="py-10 print:p-0">
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] print:block">
            <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 print:hidden">
              <dl className="space-y-4 text-sm">
                {[
                  ["Nama Penerima", cert.recipientName],
                  ["NIP", maskNip(cert.nip)],
                  ["Nomor Sertifikat", cert.number],
                  ["Pelatihan", [cert.trainingTitle, cert.trainingSubtitle].filter(Boolean).join(" ")],
                  ["Peran", cert.role],
                  ["Predikat", cert.predicate],
                  ["Pelaksanaan", `${formatDateRange(cert.startDate, cert.endDate)}${cert.location ? `, ${cert.location}` : ""}`],
                  ["Penyelenggara", cert.organizer],
                  ["Tanggal Terbit", cert.issuedAt ? formatDate(cert.issuedAt) : null],
                ]
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{k}</dt>
                      <dd className={cn("font-semibold text-ink", k === "Nomor Sertifikat" && "font-mono")}>{v}</dd>
                    </div>
                  ))}
              </dl>
              <div className="mt-6 flex flex-col gap-2">
                {valid && <PrintButton label="Unduh / Cetak PDF" icon={<Printer className="size-4" />} />}
                <Button asChild variant="ghost" className="border border-slate-200"><Link href="/verify"><ScanLine className="size-4" />Verifikasi lainnya</Link></Button>
              </div>
            </aside>
            <div className="certificate-page overflow-hidden rounded-xl shadow-xl ring-1 ring-slate-200 print:rounded-none print:shadow-none print:ring-0">
              <CertificateView data={cert} qrSvg={qr} />
            </div>
          </div>
        </Container>
      )}
      {!cert && (
        <Container className="flex justify-center py-12">
          <Button asChild variant="brand" size="lg"><Link href="/verify"><ScanLine className="size-4" />Coba Verifikasi Lagi</Link></Button>
        </Container>
      )}
    </>
  );
}
