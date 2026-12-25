import Link from "next/link";
import { ArrowRight, Check, Play } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { CountUp } from "@/components/ui/count-up";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { FeatureGrid } from "@/components/cards/feature-grid";
import { PersonCard } from "@/components/cards/person-card";
import { PostCard } from "@/components/blog/post-card";
import { aboutChecklist, aboutHighlights, managers, stats, whyChooseUs } from "@/config/content";
import { siteConfig } from "@/config/site";
import { FeaturedTrainings, type FeaturedTraining } from "@/components/sections/featured-trainings";
import { averageRating, discountPercent, packageHref } from "@/lib/package-format";
import { getFeaturedPackages, getPublishedPosts, safe } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [posts, packages] = await Promise.all([safe(getPublishedPosts({ take: 4 }), []), safe(getFeaturedPackages(5), [])]);
  const featured: FeaturedTraining[] = packages.map((p) => ({
    id: p.id,
    href: packageHref(p.id),
    name: p.name,
    tagline: p.tagline,
    category: p.category,
    badge: p.badge,
    price: p.price,
    originalPrice: p.originalPrice,
    priceUnit: p.priceUnit,
    discount: discountPercent(p.price, p.originalPrice),
    duration: p.duration,
    level: p.level,
    startDate: p.startDate?.toISOString() ?? null,
    features: p.features.slice(0, 3),
    instructorName: p.instructorName,
    instructorTitle: p.instructorTitle,
    instructorPhoto: p.instructorPhoto,
    rating: averageRating(p.reviews),
    reviewCount: p.reviews.length,
    highlighted: p.highlighted,
  }));

  return (
    <>
      <section className="relative overflow-hidden bg-navy-900 py-24 text-white md:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_30%,rgba(59,130,246,0.25),transparent_55%)]" />
        <div className="animate-float absolute -right-24 top-10 size-[28rem] rounded-full bg-blue-500/25 blur-3xl" />
        <div className="animate-float-slow absolute bottom-0 left-1/4 size-80 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <Container className="relative grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] xl:gap-20">
          <div>
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-200">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
              Lembaga Pendidikan &amp; Pelatihan
            </span>
            <h1 className="animate-fade-up mt-6 text-5xl font-extrabold leading-[1.05] [animation-delay:120ms] md:text-7xl lg:text-6xl xl:text-7xl">
              Yayasan
              <br />
              <span className="text-shimmer animate-shimmer">Abhinaya Dakara</span>
              <br />
              <span className="text-slate-400">Indonesia</span>
            </h1>
            <p className="animate-fade-up mt-6 max-w-md text-base text-slate-300 [animation-delay:260ms]">{siteConfig.description}</p>
            <div className="animate-fade-up mt-8 flex flex-wrap gap-3 [animation-delay:380ms]">
              <Button asChild variant="light" size="lg"><Link href="/contact">Hubungi Kami <ArrowRight className="size-4" /></Link></Button>
              <Button asChild variant="outline" size="lg"><Link href="/about"><Play className="size-4" />Tentang Kami</Link></Button>
            </div>
            <dl className="animate-fade-up mt-16 flex flex-wrap gap-10 [animation-delay:500ms]">
              {stats.map((s) => (
                <div key={s.label}>
                  <dd className="text-3xl font-extrabold"><CountUp value={s.value} suffix={s.suffix} /></dd>
                  <dt className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>
          {featured.length > 0 && <FeaturedTrainings items={featured} />}
        </Container>
      </section>

      <Section className="py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal direction="left">
            <SectionHeading eyebrow="Tentang Kami" title="Membangun Generasi Unggul untuk Indonesia" className="mb-6" />
            <p className="max-w-md text-sm leading-relaxed text-muted">
              Yayasan Abhinaya Dakara Indonesia berkomitmen untuk terus <strong className="text-ink">berkolaborasi, edukasi, dan bersinergi</strong> dengan berbagai pihak — guna menciptakan sumber daya manusia yang unggul dan handal.
            </p>
            <ul className="mt-5 space-y-2.5">
              {aboutChecklist.map((item) => (
                <li key={item} className="flex items-center gap-3 text-xs text-slate-600">
                  <Check className="size-4 text-brand" />{item}
                </li>
              ))}
            </ul>
            <Link href="/about" className="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-brand">
              Selengkapnya <ArrowRight className="size-3" />
            </Link>
          </Reveal>
          <FeatureGrid items={aboutHighlights} columns={2} />
        </div>
      </Section>

      <Section tone="white" className="pt-0">
        <SectionHeading eyebrow="Keunggulan Kami" title="Mengapa Memilih Kami" description="Kami hadir dengan pendekatan yang berbeda untuk menciptakan dampak nyata" />
        <FeatureGrid items={whyChooseUs} columns={4} cardClassName="bg-surface shadow-none" />
      </Section>

      <Section tone="surface">
        <SectionHeading eyebrow="Pengurus" title="Tim Pengurus Yayasan" description="Didukung oleh akademisi dan praktisi dari berbagai institusi terkemuka" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {managers.map((p, i) => <Reveal key={p.name} delay={i * 90}><PersonCard {...p} /></Reveal>)}
        </div>
      </Section>

      <Section>
        <div className="mb-12 flex items-end justify-between gap-4">
          <SectionHeading eyebrow="Berita & Artikel" title="Informasi Terkini" className="mb-0" />
          <Link href="/blog" className="flex items-center gap-1 text-xs font-semibold text-brand">Lihat semua <ArrowRight className="size-3" /></Link>
        </div>
        {posts.length === 0 ? (
          <p className="text-sm text-muted">Belum ada artikel yang dipublikasikan.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {posts.map((post, i) => <Reveal key={post.id} delay={i * 90}><PostCard post={post} /></Reveal>)}
          </div>
        )}
      </Section>
    </>
  );
}
