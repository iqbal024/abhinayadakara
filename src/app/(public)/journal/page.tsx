import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { ComingSoon } from "@/components/ui/coming-soon";

export const metadata: Metadata = { title: "Jurnal" };

export default function JournalPage() {
  return (
    <>
      <PageHero breadcrumb="Jurnal" title="Jurnal" highlight="Ilmiah" description="Publikasi ilmiah dan hasil penelitian di bidang pendidikan dan pengembangan SDM." />
      <Section tone="surface"><ComingSoon label="Jurnal" /></Section>
    </>
  );
}
