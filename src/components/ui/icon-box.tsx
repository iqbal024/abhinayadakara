import type { LucideIcon } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const iconBoxVariants = cva("inline-flex shrink-0 items-center justify-center rounded-xl", {
  variants: {
    tone: {
      blue: "bg-blue-50 text-blue-500",
      amber: "bg-amber-50 text-amber-500",
      green: "bg-emerald-50 text-emerald-500",
      purple: "bg-purple-50 text-purple-500",
      rose: "bg-rose-50 text-rose-500",
      solid: "bg-brand text-white",
    },
    size: { sm: "size-8", md: "size-11", lg: "size-14" },
  },
  defaultVariants: { tone: "blue", size: "md" },
});

export type IconTone = NonNullable<VariantProps<typeof iconBoxVariants>["tone"]>;

type IconBoxProps = VariantProps<typeof iconBoxVariants> & { icon: LucideIcon; className?: string };

export function IconBox({ icon: Icon, tone, size, className }: IconBoxProps) {
  const iconSize = size === "sm" ? "size-4" : size === "lg" ? "size-6" : "size-5";
  return (
    <span className={cn(iconBoxVariants({ tone, size }), className)}>
      <Icon className={iconSize} />
    </span>
  );
}
