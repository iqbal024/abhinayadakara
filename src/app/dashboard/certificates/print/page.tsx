import type { Metadata } from "next";
import { CertificateView } from "@/components/certificates/certificate-view";
import { CertificatePrintStyles, PrintToolbar } from "@/components/certificates/print-toolbar";
import { EmptyState } from "@/components/ui/empty-state";
import { getVerifyUrl, qrSvg } from "@/lib/certificate";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Cetak Sertifikat" };

export default async function PrintCertificatesPage({ searchParams }: { searchParams: Promise<{ ids?: string }> }) {
  const { ids = "" } = await searchParams;
  const list = ids.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 500);
  const certs = list.length ? await prisma.certificate.findMany({ where: { id: { in: list } }, orderBy: { recipientName: "asc" } }) : [];
  if (certs.length === 0) return <EmptyState title="Tidak ada sertifikat untuk dicetak" />;

  const items = await Promise.all(certs.map(async (c) => ({ cert: c, qr: await qrSvg(await getVerifyUrl(c.code)) })));
  const drafts = certs.filter((c) => c.status !== "ISSUED").length;

  return (
    <div className="space-y-6 print:space-y-0">
      <CertificatePrintStyles />
      <PrintToolbar count={certs.length} drafts={drafts} />
      {items.map(({ cert, qr }) => (
        <div key={cert.id} className="certificate-page mx-auto max-w-5xl shadow-lg ring-1 ring-slate-200 print:max-w-none print:shadow-none print:ring-0">
          <CertificateView data={cert} qrSvg={qr} />
        </div>
      ))}
    </div>
  );
}
