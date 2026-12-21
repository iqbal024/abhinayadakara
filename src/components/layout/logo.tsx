import Link from "next/link";
import { Wheat } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ variant = "dark", className }: { variant?: "dark" | "light"; className?: string }) {
  const light = variant === "light";
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)} aria-label="Abhinaya Dakara Indonesia">
      <Wheat className={cn("size-8", light ? "text-white" : "text-blue-700")} />
      <span className={cn("text-[10px] font-extrabold leading-tight tracking-wide", light ? "text-white" : "text-blue-900")}>
        ABHINAYA DAKARA
        <br />
        INDONESIA
      </span>
    </Link>
  );
}
