"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, LogIn, Menu, X } from "lucide-react";
import { navItems, type NavItem } from "@/config/site";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { Logo } from "./logo";

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  const paths = [item.href, ...(item.children?.map((c) => c.href.split("#")[0]) ?? [])];
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function DesktopItem({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item);
  const linkClass = cn("flex items-center gap-1 py-2 text-sm font-medium transition-colors hover:text-brand", active ? "text-brand" : "text-slate-700");

  if (!item.children) {
    return <Link href={item.href} className={linkClass}>{item.label}</Link>;
  }

  return (
    <div className="group relative">
      <Link href={item.href} className={linkClass}>
        {item.label}
        <ChevronDown className="size-3 transition-transform group-hover:rotate-180" />
      </Link>
      <div className="invisible absolute left-0 top-full z-50 w-56 -translate-y-2 pt-2 opacity-0 transition duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        <ul className="rounded-xl border border-slate-100 bg-white p-2 shadow-xl">
          {item.children.map((child) => (
            <li key={child.href}>
              <Link href={child.href} className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-brand-soft hover:text-brand">
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={cn("sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-shadow duration-300", scrolled ? "border-transparent shadow-md" : "border-slate-100")}>
      <Container className="flex h-16 items-center justify-between gap-6">
        <Logo />

        <div className="hidden items-center gap-8 lg:flex">
          {navItems.map((item) => (
            <DesktopItem key={item.href} item={item} pathname={pathname} />
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <Button asChild size="sm" className="h-10 px-4">
            <Link href="/contact">Hubungi Kami</Link>
          </Button>
          <Button asChild size="sm" variant="ghost" className="h-10 border border-slate-200 px-4">
            <Link href="/login"><LogIn className="size-4" />Login</Link>
          </Button>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-slate-700 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Buka menu"
          aria-expanded={open}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </Container>

      {open && (
        <div className="border-t border-slate-100 bg-white lg:hidden">
          <Container className="space-y-1 py-4">
            {navItems.map((item) => (
              <div key={item.href}>
                <Link href={item.href} onClick={close} className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                  {item.label}
                </Link>
                {item.children?.map((child) => (
                  <Link key={child.href} href={child.href} onClick={close} className="block rounded-lg py-1.5 pl-7 text-sm text-slate-500 hover:text-brand">
                    {child.label}
                  </Link>
                ))}
              </div>
            ))}
            <div className="flex gap-2 pt-3">
              <Button asChild full><Link href="/contact" onClick={close}>Hubungi Kami</Link></Button>
              <Button asChild full variant="ghost" className="border border-slate-200"><Link href="/login" onClick={close}>Login</Link></Button>
            </div>
          </Container>
        </div>
      )}
    </nav>
  );
}
