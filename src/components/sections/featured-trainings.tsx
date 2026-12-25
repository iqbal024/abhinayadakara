"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarDays, Check, ChevronLeft, ChevronRight, Clock, GraduationCap, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { cn, formatRupiah } from "@/lib/utils";

export type FeaturedTraining = {
  id: string;
  href: string;
  name: string;
  tagline: string | null;
  category: string | null;
  badge: string | null;
  price: number | null;
  originalPrice: number | null;
  priceUnit: string | null;
  discount: number;
  duration: string | null;
  level: string | null;
  startDate: string | null;
  features: string[];
  instructorName: string | null;
  instructorTitle: string | null;
  instructorPhoto: string | null;
  rating: number | null;
  reviewCount: number;
  highlighted: boolean;
};

const AUTOPLAY_MS = 6000;

/** Etalase pelatihan unggulan di hero beranda: kartu bertumpuk, berganti otomatis, klik menuju detail. */
export function FeaturedTrainings({ items }: { items: FeaturedTraining[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  const go = useCallback((dir: number) => setActive((a) => (a + dir + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => go(1), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [n, paused, go]);

  if (n === 0) return null;

  return (
    <div
      className="animate-fade-up relative min-w-0 [animation-delay:300ms]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Program pelatihan unggulan"
    >
      <div className="mb-4 flex items-center justify-between">
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
          <Sparkles className="size-3.5" />Program Unggulan
        </p>
        <Link href="/training#paket" className="flex items-center gap-1 text-xs font-semibold text-slate-300 transition hover:text-white">
          Lihat semua <ArrowRight className="size-3" />
        </Link>
      </div>

      {/* Tumpukan kartu */}
      <div className="relative">
        <div className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-amber-400/20 via-blue-500/10 to-purple-500/20 blur-3xl" />
        <div className="grid grid-cols-1">
          {items.map((item, i) => {
            const offset = (i - active + n) % n;
            const visible = offset < 3;
            return (
              <div
                key={item.id}
                aria-hidden={offset !== 0}
                className={cn(
                  "col-start-1 row-start-1 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  offset === 0 ? "z-30" : offset === 1 ? "pointer-events-none z-20" : "pointer-events-none z-10",
                  !visible && "invisible opacity-0",
                )}
                style={{
                  transform: offset === 0 ? "none" : `translateY(${Math.min(offset, 2) * 18}px) scale(${1 - Math.min(offset, 2) * 0.05})`,
                  opacity: offset === 0 ? 1 : offset === 1 ? 0.55 : offset === 2 ? 0.25 : 0,
                  transformOrigin: "bottom center",
                }}
              >
                <TrainingCard item={item} tabIndex={offset === 0 ? 0 : -1} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Kontrol */}
      <div className="relative mt-10 flex flex-wrap items-center justify-between gap-4">
        <Link href="/verify" className="group flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-400/20">
          <ShieldCheck className="size-3.5" />Sertifikat ber-QR, cek keasliannya
          <ArrowRight className="size-3 transition group-hover:translate-x-0.5" />
        </Link>
        {n > 1 && (
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Tampilkan ${item.name}`}
                  aria-current={i === active}
                  className={cn("h-1.5 cursor-pointer rounded-full transition-all duration-500", i === active ? "w-6 bg-amber-400" : "w-1.5 bg-white/30 hover:bg-white/60")}
                />
              ))}
            </div>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => go(-1)} aria-label="Sebelumnya" className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white transition hover:bg-white/10">
                <ChevronLeft className="size-4" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Berikutnya" className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white transition hover:bg-white/10">
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

function TrainingCard({ item, tabIndex }: { item: FeaturedTraining; tabIndex: number }) {
  return (
    <Link
      href={item.href}
      tabIndex={tabIndex}
      className="group relative block overflow-hidden rounded-3xl bg-gradient-to-br from-[#1d2a5e] via-[#141f48] to-[#0c1433] p-6 text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/15 transition duration-500 hover:ring-amber-300/50 md:p-7"
    >
      {/* Kilau saat hover */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgba(255,255,255,0.10)_50%,transparent_65%)] bg-[length:250%_100%] bg-[position:150%_0] transition-[background-position] duration-1000 group-hover:bg-[position:-50%_0]" />
      <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-amber-400/20 blur-3xl" />

      {item.discount > 0 && (
        <div className="absolute right-0 top-0 rounded-bl-2xl bg-gradient-to-br from-orange-500 to-amber-400 px-4 py-2 text-center font-black italic leading-none shadow-lg">
          <span className="block text-[10px]">Diskon</span>
          <span className="text-2xl">{item.discount}%</span>
        </div>
      )}

      <div className="relative flex flex-wrap items-center gap-2 pr-20">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-300 to-orange-400 px-3 py-1 text-[11px] font-extrabold text-navy-900">
          <Sparkles className="size-3" />{item.category ?? "Pelatihan"}
        </span>
        {item.badge && (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-200 ring-1 ring-amber-300/30">
            <BadgeCheck className="size-3" />{item.badge}
          </span>
        )}
      </div>

      <h3 className="relative mt-4 line-clamp-3 text-2xl font-extrabold leading-tight tracking-tight">{item.name}</h3>
      {item.tagline && <p className="relative mt-2 line-clamp-2 text-sm text-slate-300">{item.tagline}</p>}

      {(item.duration || item.level || item.startDate) && (
        <div className="relative mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-slate-200">
          {item.duration && <span className="inline-flex items-center gap-1 rounded-lg bg-white/[0.08] px-2.5 py-1"><Clock className="size-3 text-amber-300" />{item.duration}</span>}
          {item.level && <span className="inline-flex items-center gap-1 rounded-lg bg-white/[0.08] px-2.5 py-1"><GraduationCap className="size-3 text-amber-300" />{item.level}</span>}
          {item.startDate && <span className="inline-flex items-center gap-1 rounded-lg bg-white/[0.08] px-2.5 py-1"><CalendarDays className="size-3 text-amber-300" />Mulai {dateFmt.format(new Date(item.startDate))}</span>}
        </div>
      )}

      {item.features.length > 0 && (
        <ul className="relative mt-4 space-y-1.5 text-sm text-slate-200">
          {item.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-400/20"><Check className="size-2.5 text-emerald-300" strokeWidth={3} /></span>
              <span className="line-clamp-1">{f}</span>
            </li>
          ))}
        </ul>
      )}

      {item.instructorName && (
        <div className="relative mt-5 flex items-center gap-3 rounded-2xl bg-navy-950/40 p-2.5 ring-1 ring-white/10">
          <Avatar name={item.instructorName} src={item.instructorPhoto ?? undefined} size="sm" className="ring-2 ring-amber-300/60" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-amber-300">{item.instructorName}</p>
            {item.instructorTitle && <p className="truncate text-[11px] text-slate-400">{item.instructorTitle}</p>}
          </div>
        </div>
      )}

      <div className="relative mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-white/10 pt-4">
        <div>
          {item.discount > 0 && item.originalPrice !== null && <p className="text-xs font-semibold text-slate-400 line-through">{formatRupiah(item.originalPrice)}</p>}
          <p className="text-2xl font-black">
            {item.price === null ? "Hubungi Kami" : formatRupiah(item.price)}
            {item.price !== null && item.priceUnit && <span className="ml-1 text-xs font-medium text-slate-400">{item.priceUnit}</span>}
          </p>
          {item.rating !== null && (
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-300">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              <strong className="text-white">{item.rating.toFixed(1)}</strong> ({item.reviewCount} ulasan)
            </p>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-navy-900 shadow-lg transition group-hover:bg-amber-300">
          Lihat Detail <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
