import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
};

export function SectionHeading({ eyebrow, title, description, align = "left", tone = "light", className }: SectionHeadingProps) {
  const center = align === "center";
  return (
    <Reveal className={cn("mb-12 max-w-2xl", center && "mx-auto text-center", className)}>
      <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-brand">{eyebrow}</p>
      <span className={cn("mt-2 mb-4 block h-0.5 w-10 bg-brand", center && "mx-auto")} />
      <h2 className={cn("text-3xl font-extrabold md:text-4xl", tone === "dark" ? "text-white" : "text-ink")}>{title}</h2>
      {description && <p className={cn("mt-3 text-sm", tone === "dark" ? "text-slate-300" : "text-muted")}>{description}</p>}
    </Reveal>
  );
}
