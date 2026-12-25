import type { Metadata } from "next";
import { CertificateForm } from "@/components/certificates/certificate-form";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { getPackageOptions } from "@/lib/certificate-data";

export const metadata: Metadata = { title: "Sertifikat Baru" };

export default async function NewCertificatePage() {
  return (
    <>
      <DashboardPageHeader title="Sertifikat Baru" description="Buat untuk satu penerima, atau tempel daftar peserta untuk membuat banyak sekaligus." />
      <CertificateForm packages={await getPackageOptions()} />
    </>
  );
}
