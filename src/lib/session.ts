import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** Pastikan user login; redirect ke /login jika tidak. Dipakai di layout & server action dashboard. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session.user;
}
