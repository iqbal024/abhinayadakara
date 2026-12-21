import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { footerLinks, siteConfig } from "@/config/site";
import { SocialLinks } from "@/components/ui/social-links";
import { Container } from "./container";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-400">
      <Container className="grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-5">
          <Logo variant="light" />
          <p className="max-w-xs text-sm leading-relaxed">
            {siteConfig.name} — berkomitmen meningkatkan kualitas SDM melalui pendidikan dan pelatihan berkarakter.
          </p>
          <SocialLinks variant="dark" exclude={["twitter"]} />
        </div>

        {footerLinks.map((group) => (
          <div key={group.title}>
            <h3 className="mb-5 text-sm font-bold text-white">{group.title}</h3>
            <ul className="space-y-3 text-sm">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="mb-5 text-sm font-bold text-white">Kontak</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0" />{siteConfig.email}</li>
            <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0" />{siteConfig.phones[0]}</li>
            <li className="flex gap-2 text-xs"><MapPin className="mt-0.5 size-4 shrink-0" />{siteConfig.address.short}</li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/5 py-6 text-xs">
        <Container className="flex flex-col justify-between gap-2 md:flex-row">
          <span>© {new Date().getFullYear()} {siteConfig.name}</span>
          <span>Hak cipta dilindungi undang-undang</span>
        </Container>
      </div>
    </footer>
  );
}
