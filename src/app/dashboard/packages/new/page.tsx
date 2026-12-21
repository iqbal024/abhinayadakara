import type { Metadata } from "next";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PackageForm } from "@/components/dashboard/package-form";

export const metadata: Metadata = { title: "Paket Baru" };

export default function NewPackagePage() {
  return (
    <>
      <DashboardPageHeader title="Paket Baru" />
      <PackageForm />
    </>
  );
}
