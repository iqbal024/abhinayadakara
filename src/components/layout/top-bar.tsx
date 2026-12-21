import { Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "./container";

export function TopBar() {
  return (
    <div className="hidden bg-navy-950 py-2 text-[11px] text-slate-300 md:block">
      <Container className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><Mail className="size-3" />{siteConfig.email}</span>
          <span className="h-3 w-px bg-white/20" />
          <span className="flex items-center gap-1.5"><MapPin className="size-3" />{siteConfig.address.short}</span>
        </div>
        <span className="flex items-center gap-1.5"><Phone className="size-3" />{siteConfig.phones[0]}</span>
      </Container>
    </div>
  );
}
