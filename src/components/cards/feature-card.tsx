import { IconBox, type IconTone } from "@/components/ui/icon-box";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type FeatureCardProps = {
  icon: LucideIcon;
  tone: IconTone;
  title: string;
  description: string;
  className?: string;
};

export function FeatureCard({ icon, tone, title, description, className }: FeatureCardProps) {
  return (
    <article className={cn("group h-full rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5", className)}>
      <IconBox icon={icon} tone={tone} className="mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
      <h3 className="mb-2 text-sm font-bold text-ink">{title}</h3>
      <p className="text-sm leading-relaxed text-muted">{description}</p>
    </article>
  );
}
