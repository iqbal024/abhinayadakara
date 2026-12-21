import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { ReviewForm } from "@/components/dashboard/review-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Edit Ulasan" };

export default async function EditReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [review, packages] = await Promise.all([
    prisma.review.findUnique({ where: { id } }),
    prisma.trainingPackage.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!review) notFound();

  return (
    <>
      <DashboardPageHeader title="Edit Ulasan" />
      <ReviewForm review={review} packages={packages} />
    </>
  );
}
