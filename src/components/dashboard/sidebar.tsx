"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, BrainCircuit, ExternalLink, Inbox, LayoutDashboard, LogOut, Newspaper, Package, Star } from "lucide-react";
import { logout } from "@/actions/auth";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

const items = [
  { label: "Ringkasan", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "Pelatihan CT", href: "/dashboard/lesson-design", icon: BrainCircuit },
  { label: "Artikel Blog", href: "/dashboard/posts", icon: Newspaper },
  { label: "Paket Pelatihan", href: "/dashboard/packages", icon: Package },
  { label: "Ulasan", href: "/dashboard/reviews", icon: Star },
  { label: "Sertifikat", href: "/dashboard/certificates", icon: Award },
  { label: "Pesan Masuk", href: "/dashboard/messages", icon: Inbox },
];

export function DashboardSidebar({ userName }: { userName: string }) {
  const pathname = usePathname();
  return (
    <aside className="flex w-full shrink-0 flex-col bg-navy-900 p-5 text-slate-300 md:min-h-screen md:w-64 print:hidden">
      <Logo variant="light" className="mb-8" />
      <nav className="flex gap-1 overflow-x-auto md:flex-1 md:flex-col md:overflow-visible">
        {items.map(({ label, href, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors", active ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white")}>
              <Icon className="size-4" />{label}
            </Link>
          );
        })}
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-white/5 hover:text-white">
          <ExternalLink className="size-4" />Lihat Website
        </Link>
      </nav>
      <div className="mt-6 border-t border-white/10 pt-4">
        <p className="mb-2 truncate text-xs text-slate-400">{userName}</p>
        <form action={logout}>
          <button type="submit" className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-white/5 hover:text-white">
            <LogOut className="size-4" />Keluar
          </button>
        </form>
      </div>
    </aside>
  );
}
