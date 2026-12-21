import type { LucideIcon } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { IconBox } from "@/components/ui/icon-box";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

const accents = {
  navy: "border-t-navy-900 bg-white",
  blue: "border-t-blue-500 bg-blue-50/60",
  purple: "border-t-purple-500 bg-purple-50/60",
  green: "border-t-emerald-500 bg-emerald-50/60",
  amber: "border-t-amber-500 bg-amber-50/60",
};

type OrgNodeProps = {
  title: string;
  subtitle: string;
  accent: keyof typeof accents;
  icon?: LucideIcon;
  initials?: string;
  photo?: boolean;
  badge?: string;
  tags?: string[];
  className?: string;
};

export function OrgNode({ title, subtitle, accent, icon, initials, badge, tags, className }: OrgNodeProps) {
  return (
    <div className={cn("flex min-w-32 flex-col items-center rounded-xl border border-slate-100 border-t-2 px-5 py-4 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg", accents[accent], className)}>
      {icon ? <IconBox icon={icon} tone="purple" className="mb-2" /> : <Avatar name={initials ?? title} size="md" className="mb-2 bg-navy-900 text-base" />}
      <p className="text-xs font-bold text-ink">{title}</p>
      <p className="text-[10px] text-muted">{subtitle}</p>
      {badge && <span className="mt-2 rounded bg-blue-100 px-2 py-0.5 text-[9px] font-bold uppercase text-blue-600">{badge}</span>}
      {tags && <div className="mt-2 flex gap-1">{tags.map((t) => <span key={t} className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] text-amber-700">{t}</span>)}</div>}
    </div>
  );
}

export function OrgLevel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Reveal className="flex flex-col items-center">
      <span className="mb-1 h-6 w-px bg-slate-200" />
      <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
      <div className="flex flex-wrap justify-center gap-4">{children}</div>
    </Reveal>
  );
}
