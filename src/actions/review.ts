"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { reviewSchema } from "@/lib/validations";
import type { FormState } from "@/types/action";

function parseReview(formData: FormData) {
  return reviewSchema.safeParse({
    name: formData.get("name"),
    role: formData.get("role") ?? "",
    content: formData.get("content"),
    rating: formData.get("rating") ?? "5",
    photo: formData.get("photo") ?? "",
    packageId: formData.get("packageId") ?? "",
    published: formData.get("published") === "on",
  });
}

async function toData(d: NonNullable<ReturnType<typeof parseReview>["data"]>) {
  // Abaikan packageId yang sudah tidak ada agar tidak melanggar foreign key.
  const pkg = d.packageId ? await prisma.trainingPackage.findUnique({ where: { id: d.packageId }, select: { id: true } }) : null;
  return {
    name: d.name,
    role: d.role || null,
    content: d.content,
    rating: Number(d.rating),
    photo: d.photo || null,
    packageId: pkg?.id ?? null,
    published: d.published,
  };
}

function revalidateReviews() {
  revalidatePath("/training");
  revalidatePath("/dashboard/reviews");
}

export async function createReview(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const parsed = parseReview(formData);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  await prisma.review.create({ data: await toData(parsed.data) });
  revalidateReviews();
  redirect("/dashboard/reviews");
}

export async function updateReview(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const parsed = parseReview(formData);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const existing = await prisma.review.findUnique({ where: { id } });
  if (!existing) return { ok: false, message: "Ulasan tidak ditemukan." };

  await prisma.review.update({ where: { id }, data: await toData(parsed.data) });
  revalidateReviews();
  redirect("/dashboard/reviews");
}

export async function deleteReview(id: string) {
  await requireUser();
  await prisma.review.delete({ where: { id } });
  revalidateReviews();
}

export async function toggleReview(id: string) {
  await requireUser();
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) return;
  await prisma.review.update({ where: { id }, data: { published: !review.published } });
  revalidateReviews();
}
