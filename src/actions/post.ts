"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { slugify } from "@/lib/utils";
import { postSchema } from "@/lib/validations";
import type { FormState } from "@/types/action";

function parsePost(formData: FormData) {
  return postSchema.safeParse({
    title: formData.get("title"),
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    categoryName: formData.get("categoryName"),
    coverImage: formData.get("coverImage") ?? "",
    videoUrl: formData.get("videoUrl") ?? "",
    published: formData.get("published") === "on",
  });
}

async function uniqueSlug(title: string, ignoreId?: string) {
  const base = slugify(title) || "artikel";
  let slug = base;
  let n = 1;
  while (await prisma.post.findFirst({ where: { slug, NOT: ignoreId ? { id: ignoreId } : undefined } })) {
    slug = `${base}-${++n}`;
  }
  return slug;
}

function upsertCategory(name: string) {
  const slug = slugify(name);
  return prisma.category.upsert({ where: { slug }, update: {}, create: { name, slug } });
}

function revalidateBlog() {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/dashboard/posts");
}

export async function createPost(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parsePost(formData);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const { categoryName, coverImage, videoUrl, published, ...data } = parsed.data;
  const category = await upsertCategory(categoryName);

  await prisma.post.create({
    data: {
      ...data,
      coverImage: coverImage || null,
      videoUrl: videoUrl || null,
      published,
      publishedAt: published ? new Date() : null,
      slug: await uniqueSlug(data.title),
      authorId: user.id,
      categoryId: category.id,
    },
  });

  revalidateBlog();
  redirect("/dashboard/posts");
}

export async function updatePost(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const parsed = parsePost(formData);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) return { ok: false, message: "Artikel tidak ditemukan." };

  const { categoryName, coverImage, videoUrl, published, ...data } = parsed.data;
  const category = await upsertCategory(categoryName);

  await prisma.post.update({
    where: { id },
    data: {
      ...data,
      coverImage: coverImage || null,
      videoUrl: videoUrl || null,
      published,
      publishedAt: published ? (existing.publishedAt ?? new Date()) : null,
      slug: data.title === existing.title ? existing.slug : await uniqueSlug(data.title, id),
      categoryId: category.id,
    },
  });

  revalidateBlog();
  redirect("/dashboard/posts");
}

export async function deletePost(id: string) {
  await requireUser();
  await prisma.post.delete({ where: { id } });
  revalidateBlog();
}

export async function togglePublish(id: string) {
  await requireUser();
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) return;
  await prisma.post.update({
    where: { id },
    data: { published: !post.published, publishedAt: !post.published ? (post.publishedAt ?? new Date()) : null },
  });
  revalidateBlog();
}

export async function markMessageRead(id: string) {
  await requireUser();
  await prisma.message.update({ where: { id }, data: { read: true } });
  revalidatePath("/dashboard/messages");
}
