"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { packageSchema } from "@/lib/validations";
import type { FormState } from "@/types/action";

function parsePackage(formData: FormData) {
  return packageSchema.safeParse({
    name: formData.get("name"),
    tagline: formData.get("tagline") ?? "",
    description: formData.get("description") ?? "",
    price: formData.get("price") ?? "",
    priceUnit: formData.get("priceUnit") ?? "",
    features: formData.get("features") ?? "",
    sortOrder: formData.get("sortOrder") ?? "",
    originalPrice: formData.get("originalPrice") ?? "",
    category: formData.get("category") ?? "",
    badge: formData.get("badge") ?? "",
    duration: formData.get("duration") ?? "",
    level: formData.get("level") ?? "",
    startDate: formData.get("startDate") ?? "",
    deadline: formData.get("deadline") ?? "",
    instructorName: formData.get("instructorName") ?? "",
    instructorTitle: formData.get("instructorTitle") ?? "",
    instructorPhoto: formData.get("instructorPhoto") ?? "",
    highlighted: formData.get("highlighted") === "on",
    published: formData.get("published") === "on",
  });
}

function toData(d: NonNullable<ReturnType<typeof parsePackage>["data"]>) {
  return {
    name: d.name,
    tagline: d.tagline || null,
    description: d.description || null,
    price: d.price === "" ? null : Number(d.price),
    priceUnit: d.priceUnit || null,
    features: d.features.split("\n").map((f) => f.trim()).filter(Boolean).slice(0, 12),
    sortOrder: d.sortOrder === "" ? 0 : Number(d.sortOrder),
    originalPrice: d.originalPrice === "" ? null : Number(d.originalPrice),
    category: d.category || null,
    badge: d.badge || null,
    duration: d.duration || null,
    level: d.level || null,
    startDate: d.startDate ? new Date(`${d.startDate}T00:00:00+07:00`) : null,
    deadline: d.deadline ? new Date(`${d.deadline}T00:00:00+07:00`) : null,
    instructorName: d.instructorName || null,
    instructorTitle: d.instructorTitle || null,
    instructorPhoto: d.instructorPhoto || null,
    highlighted: d.highlighted,
    published: d.published,
  };
}

function revalidatePackages() {
  revalidatePath("/");
  revalidatePath("/training", "layout");
  revalidatePath("/dashboard/packages");
  revalidatePath("/dashboard/reviews");
}

export async function createPackage(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const parsed = parsePackage(formData);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  await prisma.trainingPackage.create({ data: toData(parsed.data) });
  revalidatePackages();
  redirect("/dashboard/packages");
}

export async function updatePackage(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const parsed = parsePackage(formData);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const existing = await prisma.trainingPackage.findUnique({ where: { id } });
  if (!existing) return { ok: false, message: "Paket tidak ditemukan." };

  await prisma.trainingPackage.update({ where: { id }, data: toData(parsed.data) });
  revalidatePackages();
  redirect("/dashboard/packages");
}

export async function deletePackage(id: string) {
  await requireUser();
  await prisma.trainingPackage.delete({ where: { id } });
  revalidatePackages();
}

export async function togglePackage(id: string) {
  await requireUser();
  const pkg = await prisma.trainingPackage.findUnique({ where: { id } });
  if (!pkg) return;
  await prisma.trainingPackage.update({ where: { id }, data: { published: !pkg.published } });
  revalidatePackages();
}
