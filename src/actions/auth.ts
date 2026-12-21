"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { loginSchema } from "@/lib/validations";
import type { FormState } from "@/types/action";

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) return { ok: false, message: "Email atau password salah." };
    throw error; // redirect internal Next.js harus dilempar ulang
  }
  return { ok: true };
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}
