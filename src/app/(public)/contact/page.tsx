import type { Metadata } from "next";
import { Clock, ExternalLink, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { ContactInfoCard } from "@/components/cards/contact-info-card";
import { ContactForm } from "@/components/forms/contact-form";
import { Reveal } from "@/components/ui/reveal";
import { SocialLinks } from "@/components/ui/social-links";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Kontak" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ paket?: string }> }) {
  const { paket } = await searchParams;
  const { address } = siteConfig;
  return (
    <>
      <PageHero breadcrumb="Kontak" title="Hubungi" highlight="Kami" description="Kami siap melayani pertanyaan, masukan, atau kerjasama. Silakan hubungi tim kami melalui formulir atau kontak di bawah ini." />

      <Section>
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <Reveal direction="left">
            <SectionHeading eyebrow="Informasi Kontak" title="Hubungi Kami" description="Kami dengan senang hati menerima pertanyaan, saran, atau kerja sama dari Anda." className="mb-8" />
            <div className="space-y-4">
              <ContactInfoCard icon={MapPin} title="Alamat" lines={[address.line1, address.line2, address.line3]} />
              <ContactInfoCard icon={Phone} title="Telepon" lines={[...siteConfig.phones]} />
              <ContactInfoCard icon={Mail} title="Email" lines={[siteConfig.email]} />
              <ContactInfoCard icon={Clock} title="Jam Operasional" lines={[...siteConfig.hours]} />
            </div>
            <h4 className="mt-8 mb-3 text-xs font-bold">Ikuti Kami</h4>
            <SocialLinks />
          </Reveal>
          <Reveal direction="right"><ContactForm defaultSubject={paket ? `Pendaftaran ${paket.slice(0, 80)}` : undefined} /></Reveal>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeading align="center" eyebrow="Lokasi" title="Temukan Kami" description="Kunjungi kantor kami di alamat berikut" />
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <iframe title="Lokasi kantor" src={siteConfig.mapsEmbedUrl} className="h-96 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          <div className="flex items-center justify-between gap-4 p-4 text-xs">
            <div className="flex items-center gap-3">
              <MapPin className="size-4 text-brand" />
              <div><p className="font-bold">Yayasan Abhinaya Dakara Indonesia</p><p className="text-muted">{address.short}</p></div>
            </div>
            <a href={siteConfig.mapsUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-semibold text-brand">
              <Navigation className="size-3.5" />Petunjuk Arah <ExternalLink className="size-3" />
            </a>
          </div>
        </div>
      </Section>
    </>
  );
}
