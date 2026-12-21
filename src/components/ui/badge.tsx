import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold", {
  variants: {
    tone: {
      blue: "bg-blue-50 text-blue-600",
      green: "bg-emerald-50 text-emerald-600",
      purple: "bg-purple-50 text-purple-600",
      amber: "bg-amber-50 text-amber-600",
      slate: "bg-slate-100 text-slate-600",
      outline: "border border-slate-200 text-slate-600 bg-white",
    },
  },
  defaultVariants: { tone: "blue" },
});

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>;

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
