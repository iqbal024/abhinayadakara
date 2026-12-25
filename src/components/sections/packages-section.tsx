import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarClock, Check, Clock, Crown, GraduationCap, Sparkles, Star } from "lucide-react";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Avatar } from "@/components/ui/avatar";
import { Reveal } from "@/components/ui/reveal";
import { averageRating, discountPercent, longDate, packageHref } from "@/lib/package-format";
import { cn, formatRupiah } from "@/lib/utils";

export type PackageItem = {
  id: string;
  name: string;
  tagline: string | null;
  price: number | null;
  priceUnit: string | null;
  features: string[];
  highlighted: boolean;
  originalPrice: number | null;
  category: string | null;
  badge: string | null;
  duration: string | null;
  level: string | null;
  startDate: Date | null;
  deadline: Date | null;
  instructorName: string | null;
  instructorTitle: string | null;
  instructorPhoto: string | null;
  reviews: { rating: number }[];
};

const layout = (n: number) =>
  n === 1 ? "mx-auto max-w-sm" : n === 2 ? "mx-auto max-w-3xl md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3";


function Chip({ icon: Icon, children }: { icon: typeof Clock; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/70 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-1 text-[11px] font-semibold text-amber-900">
      <Icon className="size-3 text-amber-600" />
      {children}
    </span>
  );
}

export function PackagesSection({ packages }: { packages: PackageItem[] }) {
  if (packages.length === 0) return null;

  return (
    <Section id="paket" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.14),transparent_70%)]" />
      <SectionHeading align="center" eyebrow="Paket Pelatihan" title="Pilih Paket yang Sesuai" description="Pilih paket sesuai kebutuhan Anda atau institusi Anda" />
      <div className={cn("relative grid items-stretch gap-7", layout(packages.length))}>
        {packages.map((p, i) => {
          const discount = discountPercent(p.price, p.originalPrice);
          const rating = averageRating(p.reviews);
          const hasInstructor = Boolean(p.instructorName);
          const features = p.features.slice(0, 5);
          const more = p.features.length - features.length;

          return (
            <Reveal key={p.id} delay={i * 110} className="h-full">
              <article
                className={cn(
                  "group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white transition duration-500 hover:-translate-y-2",
                  p.highlighted
                    ? "shadow-[0_20px_60px_-15px_rgba(245,158,11,0.45)] ring-2 ring-amber-400 hover:shadow-[0_30px_80px_-15px_rgba(245,158,11,0.6)]"
                    : "shadow-[0_10px_40px_-15px_rgba(10,17,40,0.25)] ring-1 ring-slate-200/80 hover:shadow-[0_30px_70px_-20px_rgba(10,17,40,0.4)] hover:ring-amber-300/70",
                )}
              >
                {/* Header */}
                <header className="relative flex min-h-28 items-center overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-[#1b2a5c] px-6 py-6">
                  <div className="absolute -left-10 -top-16 size-48 rounded-full bg-blue-500/20 blur-3xl" />
                  <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_40%,rgba(255,255,255,0.07)_50%,transparent_60%)] bg-[length:250%_100%] bg-[position:150%_0] transition-[background-position] duration-1000 group-hover:bg-[position:-50%_0]" />
                  {p.badge && (
                    <span className="absolute left-0 top-3 inline-flex items-center gap-1.5 rounded-r-lg bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 py-1 pl-3 pr-4 text-[10px] font-extrabold uppercase tracking-wide text-navy-900 shadow-lg">
                      <BadgeCheck className="size-3.5" />
                      {p.badge}
                    </span>
                  )}
                  <div className={cn("relative flex items-center gap-2.5 text-white", p.badge && "mt-6")}>
                    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 text-navy-900 shadow-md">
                      <Sparkles className="size-4.5" />
                    </span>
                    <span className="text-lg font-extrabold tracking-tight">{p.category ?? "Pelatihan"}</span>
                  </div>
                  {discount > 0 && (
                    <div className="absolute right-0 top-0 flex h-full w-28 flex-col items-center justify-center bg-gradient-to-br from-orange-500 via-orange-500 to-amber-400 text-white [clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)]">
                      <span className="pl-3 text-[11px] font-bold italic leading-none">Diskon</span>
                      <span className="pl-3 text-3xl font-black italic leading-tight">{discount}%</span>
                      <span className="pl-3 text-[10px] font-semibold italic leading-none">off</span>
                    </div>
                  )}
                  {p.highlighted && (
                    <span className="absolute bottom-3 left-6 inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300 ring-1 ring-amber-300/40">
                      <Crown className="size-3" /> Terpopuler
                    </span>
                  )}
                </header>

                {/* Body */}
                <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
                  <h3 className="text-xl font-extrabold leading-snug text-navy-900">
                    <Link href={packageHref(p.id)} className="transition-colors hover:text-brand">{p.name}</Link>
                  </h3>
                  {p.tagline && <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{p.tagline}</p>}

                  {(p.duration || p.deadline || p.level) && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {p.duration && <Chip icon={Clock}>Durasi: {p.duration}</Chip>}
                      {p.deadline && <Chip icon={CalendarClock}>Batas Pendaftaran: {longDate(p.deadline)}</Chip>}
                      {p.level && <Chip icon={GraduationCap}>Level: {p.level}</Chip>}
                    </div>
                  )}

                  {hasInstructor && (
                    <div className="relative mt-5 flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-navy-900 to-[#2b3a7a] p-3 pr-4 shadow-inner">
                      <div className="absolute -right-6 -top-6 size-20 rounded-full bg-amber-400/10 blur-xl" />
                      <div className="relative shrink-0 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 p-0.5">
                        <Avatar name={p.instructorName!} src={p.instructorPhoto ?? undefined} size="md" className="rounded-[14px] ring-0" />
                      </div>
                      <div className="relative min-w-0">
                        <p className="truncate text-sm font-bold text-amber-400">{p.instructorName}</p>
                        {p.instructorTitle && <p className="mt-0.5 line-clamp-3 text-[11px] leading-snug text-slate-200">{p.instructorTitle}</p>}
                      </div>
                    </div>
                  )}

                  <ul className="my-5 flex-1 space-y-2.5 text-sm">
                    {features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-amber-100">
                          <Check className="size-2.5 text-amber-700" strokeWidth={3} />
                        </span>
                        <span className="text-slate-700">{f}</span>
                      </li>
                    ))}
                    {more > 0 && <li className="pl-6.5 text-xs font-semibold text-amber-700">+ {more} fasilitas lainnya</li>}
                  </ul>

                  {/* Harga */}
                  <div className="flex items-end justify-between gap-3 border-t border-dashed border-slate-200 pt-4">
                    <div>
                      {p.originalPrice !== null && discount > 0 && (
                        <p className="text-sm font-bold text-amber-500 line-through decoration-2">{formatRupiah(p.originalPrice)}</p>
                      )}
                      {p.price === null ? (
                        <p className="text-2xl font-black text-navy-900">Hubungi Kami</p>
                      ) : (
                        <p className="flex items-baseline gap-1.5">
                          <span className="bg-gradient-to-r from-navy-900 to-[#2b3a7a] bg-clip-text text-3xl font-black text-transparent">{formatRupiah(p.price)}</span>
                          {p.priceUnit && <span className="text-xs text-slate-500">{p.priceUnit}</span>}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1 text-right">
                      {p.startDate && <p className="text-[11px] text-slate-500">Kelas dimulai: <span className="font-semibold text-navy-900">{longDate(p.startDate)}</span></p>}
                      {rating !== null && (
                        <p className="flex items-center justify-end gap-1.5">
                          <span className="text-sm font-bold text-navy-900">{rating.toFixed(1)}<span className="text-slate-400">/5</span></span>
                          <span className="inline-flex gap-0.5" role="img" aria-label={`Rating ${rating.toFixed(1)} dari 5`}>
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star key={n} className={cn("size-3.5", n <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-slate-300")} />
                            ))}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/contact?paket=${encodeURIComponent(p.name)}`}
                    className="group/cta relative mt-5 inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-navy-900 via-[#1e2f6b] to-navy-900 bg-[length:200%_100%] text-sm font-bold text-white shadow-lg shadow-navy-900/30 transition-all duration-500 hover:bg-[position:100%_0] hover:shadow-xl hover:shadow-amber-500/30"
                  >
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
                    Daftar Sekarang
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover/cta:translate-x-1" />
                  </Link>
                  <Link href={packageHref(p.id)} className="mt-2.5 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold text-navy-900 ring-1 ring-slate-200 transition hover:bg-slate-50 hover:ring-amber-300">
                    Lihat Detail Pelatihan
                  </Link>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
