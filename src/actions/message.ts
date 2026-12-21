"use server";

import { prisma } from "@/lib/prisma";
import { messageSchema } from "@/lib/validations";
import type { FormState } from "@/types/action";

export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = messageSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await prisma.message.create({ data: parsed.data });
  } catch {
    return { ok: false, message: "Pesan gagal dikirim. Silakan coba lagi." };
  }
  return { ok: true, message: "Terima kasih! Pesan Anda sudah kami terima." };
}
