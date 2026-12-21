import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { FeatureGrid } from "@/components/cards/feature-grid";
import { PackagesSection } from "@/components/sections/packages-section";
import { ReviewsSection } from "@/components/sections/reviews-section";
import { trainings } from "@/config/content";
import { getPublishedPackages, getPublishedReviews, safe } from "@/lib/queries";

export const metadata: Metadata = { title: "Pelatihan" };
export const dynamic = "force-dynamic";

export default async function TrainingPage() {
  const [packages, reviews] = await Promise.all([
    safe(getPublishedPackages(), []),
    safe(getPublishedReviews(9), []),
  ]);

  return (
    <>
      <PageHero breadcrumb="Pelatihan" title="Program" highlight="Pelatihan" description="Program pelatihan berkarakter dan relevan dengan kebutuhan dunia kerja dan akademik." />
      <Section tone="surface">
        <SectionHeading align="center" eyebrow="Program Unggulan" title="Pelatihan Kami" description="Dirancang bersama akademisi dan praktisi berpengalaman" />
        <FeatureGrid items={trainings} columns={3} />
      </Section>
      <PackagesSection packages={packages} />
      <ReviewsSection reviews={reviews} />
    </>
  );
}
