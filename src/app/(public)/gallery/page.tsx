import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { ComingSoon } from "@/components/ui/coming-soon";

export const metadata: Metadata = { title: "Galeri" };

export default function GalleryPage() {
  return (
    <>
      <PageHero breadcrumb="Galeri" title="Galeri" highlight="Kegiatan" description="Dokumentasi kegiatan dan program Yayasan Abhinaya Dakara Indonesia." />
      <Section tone="surface"><ComingSoon label="Galeri" /></Section>
    </>
  );
}
