import type { LucideIcon } from "lucide-react";
import { IconBox } from "@/components/ui/icon-box";

type ContactInfoCardProps = { icon: LucideIcon; title: string; lines: string[] };

export function ContactInfoCard({ icon, title, lines }: ContactInfoCardProps) {
  return (
    <div className="flex gap-4 rounded-xl bg-surface p-5 transition duration-300 hover:translate-x-1.5 hover:shadow-md">
      <IconBox icon={icon} tone="solid" />
      <div className="text-sm text-slate-700">
        <p className="font-bold text-ink">{title}</p>
        {lines.map((line) => <p key={line}>{line}</p>)}
      </div>
    </div>
  );
}
