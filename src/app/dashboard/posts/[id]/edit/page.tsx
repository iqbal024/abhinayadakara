import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PostForm } from "@/components/dashboard/post-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Edit Artikel" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [post, categories] = await Promise.all([
    prisma.post.findUnique({ where: { id }, include: { category: { select: { name: true } } } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
  ]);
  if (!post) notFound();

  return (
    <>
      <DashboardPageHeader title="Edit Artikel" />
      <PostForm post={post} categories={categories.map((c) => c.name)} />
    </>
  );
}
