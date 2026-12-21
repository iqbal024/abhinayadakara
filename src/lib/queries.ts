import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const summarySelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  coverImage: true,
  publishedAt: true,
  category: { select: { name: true, slug: true } },
  author: { select: { name: true } },
} satisfies Prisma.PostSelect;

export type PostSummary = Prisma.PostGetPayload<{ select: typeof summarySelect }>;

const publishedOnly = { published: true } satisfies Prisma.PostWhereInput;

export function getPublishedPosts({ category, take }: { category?: string; take?: number } = {}) {
  return prisma.post.findMany({
    where: { ...publishedOnly, ...(category ? { category: { slug: category } } : {}) },
    select: summarySelect,
    orderBy: { publishedAt: "desc" },
    take,
  });
}

export function getPopularPosts(take = 5) {
  return prisma.post.findMany({ where: publishedOnly, select: summarySelect, orderBy: { views: "desc" }, take });
}

export function getCategoriesWithCount() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, _count: { select: { posts: { where: publishedOnly } } } },
  });
}

export function getPostBySlug(slug: string) {
  return prisma.post.findFirst({
    where: { slug, ...publishedOnly },
    include: { category: true, author: { select: { name: true } } },
  });
}

export function getPublishedPackages() {
  return prisma.trainingPackage.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: { reviews: { where: { published: true }, select: { rating: true } } },
  });
}

export function getPublishedReviews(take?: number) {
  return prisma.review.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    take,
    include: { package: { select: { name: true } } },
  });
}

/** Query aman: kembalikan fallback jika DB belum siap (mis. saat pengembangan awal). */
export async function safe<T>(query: Promise<T>, fallback: T): Promise<T> {
  try {
    return await query;
  } catch (error) {
    console.error("[db]", error instanceof Error ? error.message : error);
    return fallback;
  }
}
