import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { SocialIcon } from "./social-icon";

type SocialLinksProps = { variant?: "light" | "dark"; exclude?: string[] };

export function SocialLinks({ variant = "light", exclude = [] }: SocialLinksProps) {
  return (
    <ul className="flex gap-2">
      {siteConfig.socials
        .filter((s) => !exclude.includes(s.icon))
        .map((s) => (
          <li key={s.icon}>
            <a
              href={s.href}
              aria-label={s.label}
              className={cn(
                "flex size-9 items-center justify-center rounded-lg border transition duration-200 hover:-translate-y-1",
                variant === "light"
                  ? "border-slate-200 bg-surface text-slate-600 hover:bg-slate-200"
                  : "border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white",
              )}
            >
              <SocialIcon name={s.icon} />
            </a>
          </li>
        ))}
    </ul>
  );
}
