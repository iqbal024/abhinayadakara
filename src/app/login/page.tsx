import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Logo } from "@/components/layout/logo";
import { LoginForm } from "@/components/forms/login-form";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-900 px-5">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <Logo className="mb-6" />
        <h1 className="text-2xl font-extrabold">Masuk Dashboard</h1>
        <p className="mb-6 mt-1 text-sm text-muted">Kelola artikel blog dan pesan masuk.</p>
        <LoginForm />
        <Link href="/" className="mt-6 block text-center text-xs font-semibold text-brand">← Kembali ke website</Link>
      </div>
    </main>
  );
}
