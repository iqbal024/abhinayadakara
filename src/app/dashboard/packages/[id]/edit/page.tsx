import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PackageForm } from "@/components/dashboard/package-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Edit Paket" };

export default async function EditPackagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pkg = await prisma.trainingPackage.findUnique({ where: { id } });
  if (!pkg) notFound();

  return (
    <>
      <DashboardPageHeader title="Edit Paket" />
      <PackageForm pkg={pkg} />
    </>
  );
}
