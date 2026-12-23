import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ variant = "dark", className }: { variant?: "dark" | "light"; className?: string }) {
  const light = variant === "light";
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)} aria-label="Abhinaya Dakara Indonesia">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo.png" alt="" width={406} height={147} className={cn("h-10 w-auto", light && "brightness-0 invert")} />
    </Link>
  );
}
