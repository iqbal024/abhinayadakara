"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { ReviewItem } from "./reviews-section";

const INTERVAL_MS = 5500;

function GoldStars({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-1" role="img" aria-label={`Rating ${value} dari 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("size-4", n <= value ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]" : "text-white/20")} />
      ))}
    </span>
  );
}

/** Slider ulasan otomatis: slide aktif di tengah, berhenti saat disorot/disentuh, bisa digeser. */
export function ReviewsCarousel({ reviews }: { reviews: ReviewItem[] }) {
  const n = reviews.length;
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(1);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setPerView(wide.matches ? 3 : 1);
      setReduced(motion.matches);
    };
    sync();
    wide.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    return () => {
      wide.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  const go = useCallback((to: number) => setIndex(((to % n) + n) % n), [n]);

  useEffect(() => {
    if (paused || reduced || n < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % n), INTERVAL_MS);
    return () => clearTimeout(t);
  }, [index, paused, reduced, n]);

  const slideW = 100 / perView;
  const autoplay = !paused && !reduced && n > 1;

  return (
    <div
      className="relative"
      role="group"
      aria-roledescription="carousel"
      aria-label="Ulasan peserta"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index - 1);
        if (e.key === "ArrowRight") go(index + 1);
      }}
    >
      <div
        className="overflow-hidden py-8 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]"
        onPointerDown={(e) => {
          touchX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (touchX.current === null) return;
          const dx = e.clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        }}
      >
        <div
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(${50 - (index + 0.5) * slideW}%)` }}
        >
          {reviews.map((r, i) => {
            const active = i === index;
            return (
              <div key={r.id} className="shrink-0 px-3 sm:px-4" style={{ flexBasis: `${slideW}%` }} aria-hidden={!active && perView === 1} aria-label={`${i + 1} dari ${n}`}>
                <figure
                  className={cn(
                    "relative flex h-full min-h-72 flex-col overflow-hidden rounded-3xl border p-7 transition duration-700 sm:p-8",
                    active
                      ? "scale-100 border-amber-300/50 bg-gradient-to-br from-white/[0.12] to-white/[0.04] opacity-100 shadow-[0_30px_80px_-20px_rgba(251,191,36,0.35)] backdrop-blur"
                      : "scale-[0.9] border-white/10 bg-white/[0.04] opacity-40",
                  )}
                >
                  <Quote className="absolute -right-2 -top-2 size-24 rotate-180 fill-amber-400/10 text-transparent" />
                  <GoldStars value={r.rating} />
                  <blockquote className="relative my-5 flex-1 text-[15px] leading-relaxed text-slate-100 sm:text-base">“{r.content}”</blockquote>
                  <figcaption className="relative flex items-center gap-3.5 border-t border-white/10 pt-5">
                    <span className="rounded-full bg-gradient-to-br from-amber-300 to-orange-500 p-0.5">
                      <Avatar name={r.name} src={r.photo ?? undefined} size="md" className="ring-2 ring-navy-900" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-white">{r.name}</p>
                      {r.role && <p className="truncate text-xs text-slate-300">{r.role}</p>}
                      {r.package && <p className="mt-1 truncate text-[11px] font-semibold text-amber-300">{r.package.name}</p>}
                    </div>
                  </figcaption>
                </figure>
              </div>
            );
          })}
        </div>
      </div>

      {n > 1 && (
        <div className="mt-2 flex items-center justify-center gap-5">
          <button type="button" onClick={() => go(index - 1)} aria-label="Ulasan sebelumnya" className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-amber-300/60 hover:bg-amber-400/10 hover:text-amber-300">
            <ChevronLeft className="size-5" />
          </button>
          <div className="flex items-center gap-2">
            {reviews.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Ulasan ${i + 1}`}
                aria-current={i === index}
                className="relative h-1.5 cursor-pointer overflow-hidden rounded-full bg-white/20 transition-all duration-500"
                style={{ width: i === index ? 40 : 8 }}
              >
                {i === index && (
                  <span
                    key={`${index}-${paused}`}
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-amber-300 to-orange-400"
                    style={autoplay ? { animation: `review-progress ${INTERVAL_MS}ms linear forwards` } : { width: "100%" }}
                  />
                )}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => go(index + 1)} aria-label="Ulasan berikutnya" className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-amber-300/60 hover:bg-amber-400/10 hover:text-amber-300">
            <ChevronRight className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}
