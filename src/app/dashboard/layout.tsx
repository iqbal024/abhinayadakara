import type { Metadata } from "next";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | Dashboard" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="flex min-h-screen flex-col bg-surface md:flex-row print:bg-white">
      <DashboardSidebar userName={user.name ?? user.email ?? "Admin"} />
      <main className="min-w-0 flex-1 p-6 md:p-10 print:p-0">{children}</main>
    </div>
  );
}
