import type { Metadata } from "next";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { ReviewForm } from "@/components/dashboard/review-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Ulasan Baru" };

export default async function NewReviewPage() {
  const packages = await prisma.trainingPackage.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <DashboardPageHeader title="Ulasan Baru" />
      <ReviewForm packages={packages} />
    </>
  );
}
