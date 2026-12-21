import { Star } from "lucide-react";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { ReviewsCarousel } from "./reviews-carousel";
import { cn } from "@/lib/utils";

export type ReviewItem = {
  id: string;
  name: string;
  role: string | null;
  content: string;
  rating: number;
  photo: string | null;
  package: { name: string } | null;
};

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} role="img" aria-label={`Rating ${value} dari 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("size-4", n <= value ? "fill-amber-400 text-amber-400" : "text-slate-300")} />
      ))}
    </span>
  );
}

export function ReviewsSection({ reviews }: { reviews: ReviewItem[] }) {
  if (reviews.length === 0) return null;
  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  return (
    <Section tone="dark" id="ulasan" className="relative overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950">
      <div className="pointer-events-none absolute left-1/2 top-0 size-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 size-[28rem] rounded-full bg-blue-500/15 blur-3xl" />
      <div className="relative">
        <SectionHeading align="center" tone="dark" eyebrow="Ulasan Peserta" title="Apa Kata Mereka" description="Pengalaman peserta yang telah mengikuti program kami" />
        <Reveal className="-mt-6 mb-6 flex flex-wrap items-center justify-center gap-3 text-sm text-white">
          <span className="inline-flex items-center gap-3 rounded-full border border-amber-300/30 bg-white/5 px-5 py-2 backdrop-blur">
            <Stars value={Math.round(average)} className="[&_svg]:size-4" />
            <span className="text-lg font-extrabold text-amber-300">{average.toFixed(1)}</span>
            <span className="text-slate-300">dari {reviews.length} ulasan</span>
          </span>
        </Reveal>
        <ReviewsCarousel reviews={reviews} />
      </div>
    </Section>
  );
}
