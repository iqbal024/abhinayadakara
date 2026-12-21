import type { Metadata } from "next";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PostForm } from "@/components/dashboard/post-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Artikel Baru" };

export default async function NewPostPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" }, select: { name: true } });
  return (
    <>
      <DashboardPageHeader title="Artikel Baru" />
      <PostForm categories={categories.map((c) => c.name)} />
    </>
  );
}
