import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CertificateForm } from "@/components/certificates/certificate-form";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { getPackageOptions, toFormValues } from "@/lib/certificate-data";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Edit Sertifikat" };

export default async function EditCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cert = await prisma.certificate.findUnique({ where: { id } });
  if (!cert) notFound();
  return (
    <>
      <DashboardPageHeader title="Edit Sertifikat" description={cert.number ?? "Draf"} />
      <CertificateForm certificate={toFormValues(cert)} packages={await getPackageOptions()} />
    </>
  );
}
