import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/layout/section";

export function CtaSection() {
  return (
    <Section tone="dark" className="relative overflow-hidden py-24">
      <div className="animate-float pointer-events-none absolute -right-24 top-0 size-96 rounded-full bg-blue-500/15 blur-3xl" />
      <Reveal className="relative">
      <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-blue-400">Mari Berkolaborasi</p>
      <span className="mt-2 mb-5 block h-0.5 w-10 bg-blue-400" />
      <h2 className="text-3xl font-extrabold text-slate-200 md:text-4xl">
        Siap Bermitra atau
        <br />
        Mengikuti Program Kami?
      </h2>
      <p className="mt-4 max-w-md text-sm text-slate-400">
        Hubungi tim kami untuk informasi lebih lanjut mengenai program pelatihan, kerjasama institusi, atau kesempatan berpartisipasi.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild variant="light" size="lg">
          <Link href="/contact"><Mail className="size-4" />Kirim Pesan</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <a href={`tel:${siteConfig.phones[0].replace(/-/g, "")}`}><Phone className="size-4" />{siteConfig.phones[0]}</a>
        </Button>
      </div>
      </Reveal>
    </Section>
  );
}
