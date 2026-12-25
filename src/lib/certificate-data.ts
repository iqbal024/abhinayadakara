import type { Certificate } from "@prisma/client";
import type { CertificateFormValues } from "@/components/certificates/certificate-form";
import { prisma } from "@/lib/prisma";

const ymd = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(d);

export function toFormValues(c: Certificate): CertificateFormValues {
  return {
    id: c.id,
    recipientName: c.recipientName,
    nip: c.nip,
    role: c.role,
    predicate: c.predicate,
    trainingTitle: c.trainingTitle,
    trainingSubtitle: c.trainingSubtitle,
    organizer: c.organizer,
    location: c.location,
    startDate: ymd(c.startDate),
    endDate: c.endDate ? ymd(c.endDate) : null,
    signerName: c.signerName,
    signerTitle: c.signerTitle,
    signatureImage: c.signatureImage,
    packageId: c.packageId,
    number: c.number,
    status: c.status,
  };
}

export async function getPackageOptions() {
  const pkgs = await prisma.trainingPackage.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], select: { id: true, name: true, startDate: true } });
  return pkgs.map((p) => ({ id: p.id, name: p.name, startDate: p.startDate ? ymd(p.startDate) : null }));
}
