import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "./container";

type PageHeroProps = {
  title: string;
  /** Kata di akhir judul yang diberi warna biru. */
  highlight?: string;
  description?: string;
  breadcrumb: string;
};

export function PageHero({ title, highlight, description, breadcrumb }: PageHeroProps) {
  return (
    <header className="relative overflow-hidden bg-navy-900 py-16 text-white md:py-20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(59,130,246,0.18),transparent_55%)]" />
      <div className="animate-float absolute -right-20 -top-24 size-96 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="animate-float-slow absolute -bottom-32 left-1/3 size-72 rounded-full bg-indigo-500/15 blur-3xl" />
      <Container className="relative">
        <nav aria-label="Breadcrumb" className="animate-fade-up mb-8 flex items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="font-medium text-slate-200 hover:text-white">Beranda</Link>
          <ChevronRight className="size-3" />
          <span>{breadcrumb}</span>
        </nav>
        <h1 className="animate-fade-up text-4xl font-extrabold [animation-delay:120ms] md:text-6xl">
          {title} {highlight && <span className="text-shimmer animate-shimmer">{highlight}</span>}
        </h1>
        {description && <p className="animate-fade-up mt-5 max-w-xl text-base text-slate-300 [animation-delay:240ms]">{description}</p>}
      </Container>
    </header>
  );
}
