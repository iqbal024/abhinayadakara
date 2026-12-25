import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Crown,
  GraduationCap,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { Container } from "@/components/layout/container";
import { Stars } from "@/components/sections/reviews-section";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { siteConfig } from "@/config/site";
import { averageRating, discountPercent, isDeadlinePassed, longDate, packageHref } from "@/lib/package-format";
import { getFeaturedPackages, getPublishedPackage, safe } from "@/lib/queries";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pkg = await safe(getPublishedPackage(id), null);
  if (!pkg) return { title: "Pelatihan" };
  return { title: pkg.name, description: pkg.tagline ?? pkg.description?.slice(0, 160) ?? siteConfig.description };
}

export default async function TrainingDetailPage({ params }: Props) {
  const { id } = await params;
  const [pkg, others] = await Promise.all([safe(getPublishedPackage(id), null), safe(getFeaturedPackages(4), [])]);
  if (!pkg) notFound();

  const discount = discountPercent(pkg.price, pkg.originalPrice);
  const rating = averageRating(pkg.reviews);
  const registerHref = `/contact?paket=${encodeURIComponent(pkg.name)}`;
  const deadlinePassed = isDeadlinePassed(pkg.deadline);
  const paragraphs = (pkg.description ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const related = others.filter((o) => o.id !== pkg.id).slice(0, 3);

  const facts = [
    pkg.duration && { icon: Clock, label: "Durasi", value: pkg.duration },
    pkg.level && { icon: GraduationCap, label: "Level", value: pkg.level },
    pkg.startDate && { icon: CalendarDays, label: "Kelas dimulai", value: longDate(pkg.startDate) },
    pkg.deadline && { icon: CalendarClock, label: "Batas pendaftaran", value: longDate(pkg.deadline) },
  ].filter(Boolean) as { icon: typeof Clock; label: string; value: string }[];

  return (
    <>
      {/* Hero */}
      <header className="relative overflow-hidden bg-navy-900 pb-28 pt-14 text-white md:pt-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(251,191,36,0.16),transparent_50%),radial-gradient(circle_at_10%_90%,rgba(59,130,246,0.2),transparent_50%)]" />
        <div className="animate-float absolute -right-20 -top-24 size-96 rounded-full bg-blue-500/20 blur-3xl" />
        <Container className="relative">
          <nav aria-label="Breadcrumb" className="animate-fade-up mb-8 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <Link href="/" className="font-medium text-slate-200 hover:text-white">Beranda</Link>
            <ChevronRight className="size-3" />
            <Link href="/training" className="font-medium text-slate-200 hover:text-white">Pelatihan</Link>
            <ChevronRight className="size-3" />
            <span className="line-clamp-1">{pkg.name}</span>
          </nav>
          <div className="animate-fade-up flex flex-wrap items-center gap-2 [animation-delay:80ms]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-300 to-orange-400 px-3 py-1 text-xs font-extrabold text-navy-900">
              <Sparkles className="size-3.5" />{pkg.category ?? "Pelatihan"}
            </span>
            {pkg.badge && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-200 ring-1 ring-amber-300/30">
                <BadgeCheck className="size-3.5" />{pkg.badge}
              </span>
            )}
            {pkg.highlighted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-300 ring-1 ring-amber-300/40">
                <Crown className="size-3.5" />Terpopuler
              </span>
            )}
          </div>
          <h1 className="animate-fade-up mt-5 max-w-3xl text-4xl font-extrabold leading-tight [animation-delay:160ms] md:text-5xl">{pkg.name}</h1>
          {pkg.tagline && <p className="animate-fade-up mt-4 max-w-2xl text-lg text-slate-300 [animation-delay:240ms]">{pkg.tagline}</p>}
          {rating !== null && (
            <p className="animate-fade-up mt-5 flex items-center gap-2 text-sm [animation-delay:320ms]">
              <Stars value={Math.round(rating)} />
              <strong className="text-amber-300">{rating.toFixed(1)}</strong>
              <a href="#ulasan-paket" className="text-slate-300 underline-offset-4 hover:underline">({pkg.reviews.length} ulasan)</a>
            </p>
          )}
        </Container>
      </header>

      <Container className="relative -mt-20 pb-20">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          {/* Konten */}
          <div className="space-y-8">
            {facts.length > 0 && (
              <div className="grid grid-cols-2 gap-3 rounded-3xl bg-white p-4 shadow-[0_20px_50px_-20px_rgba(10,17,40,0.3)] md:grid-cols-4">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-2xl bg-surface p-4">
                    <Icon className="mb-2 size-5 text-amber-500" />
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</p>
                    <p className="mt-0.5 text-sm font-bold">{value}</p>
                  </div>
                ))}
              </div>
            )}

            {paragraphs.length > 0 && (
              <Reveal className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-100">
                <h2 className="mb-4 text-xl font-extrabold">Tentang Pelatihan</h2>
                <div className="space-y-4 text-[15px] leading-relaxed text-slate-700">
                  {paragraphs.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
                </div>
              </Reveal>
            )}

            <Reveal className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-100">
              <h2 className="mb-5 text-xl font-extrabold">Yang Anda Dapatkan</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {pkg.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 rounded-2xl bg-surface p-4 text-sm">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-orange-400">
                      <Check className="size-3 text-navy-900" strokeWidth={3} />
                    </span>
                    <span className="text-slate-700">{f}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            {pkg.instructorName && (
              <Reveal className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy-900 to-[#2b3a7a] p-7 text-white">
                <div className="absolute -right-10 -top-10 size-40 rounded-full bg-amber-400/15 blur-2xl" />
                <p className="relative mb-4 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Instruktur</p>
                <div className="relative flex items-center gap-5">
                  <div className="rounded-3xl bg-gradient-to-br from-amber-300 to-orange-500 p-1">
                    <Avatar name={pkg.instructorName} src={pkg.instructorPhoto ?? undefined} size="lg" className="rounded-[20px] ring-0" />
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-amber-300">{pkg.instructorName}</p>
                    {pkg.instructorTitle && <p className="mt-1 text-sm text-slate-200">{pkg.instructorTitle}</p>}
                  </div>
                </div>
              </Reveal>
            )}

            <Reveal className="flex flex-wrap items-center gap-5 rounded-3xl bg-emerald-50 p-6 ring-1 ring-emerald-100">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500 text-white"><ShieldCheck className="size-6" /></span>
              <div className="flex-1">
                <p className="font-bold text-emerald-900">Sertifikat resmi dengan QR verifikasi</p>
                <p className="text-sm text-emerald-800">Setiap sertifikat peserta dapat dicek keasliannya kapan saja di halaman verifikasi.</p>
              </div>
              <Button asChild variant="ghost" size="sm" className="border border-emerald-200 bg-white"><Link href="/verify">Cek Sertifikat</Link></Button>
            </Reveal>

            {pkg.reviews.length > 0 && (
              <section id="ulasan-paket" className="scroll-mt-24">
                <h2 className="mb-4 text-xl font-extrabold">Ulasan Peserta</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {pkg.reviews.slice(0, 6).map((r) => (
                    <figure key={r.id} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
                      <Stars value={r.rating} />
                      <blockquote className="mt-3 text-sm leading-relaxed text-slate-700">“{r.content}”</blockquote>
                      <figcaption className="mt-4 flex items-center gap-3">
                        <Avatar name={r.name} src={r.photo ?? undefined} size="sm" />
                        <div>
                          <p className="text-sm font-bold">{r.name}</p>
                          {r.role && <p className="text-xs text-muted">{r.role}</p>}
                        </div>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Kartu daftar */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-3xl bg-white shadow-[0_30px_70px_-25px_rgba(10,17,40,0.45)] ring-1 ring-slate-100">
              <div className="relative bg-gradient-to-br from-navy-950 via-navy-900 to-[#1b2a5c] p-6 text-white">
                {discount > 0 && (
                  <span className="absolute right-0 top-0 rounded-bl-2xl bg-gradient-to-br from-orange-500 to-amber-400 px-4 py-2 text-lg font-black italic">-{discount}%</span>
                )}
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Investasi</p>
                {discount > 0 && pkg.originalPrice !== null && <p className="mt-2 text-sm font-bold text-amber-400 line-through">{formatRupiah(pkg.originalPrice)}</p>}
                <p className="mt-1 text-3xl font-black">{pkg.price === null ? "Hubungi Kami" : formatRupiah(pkg.price)}</p>
                {pkg.price !== null && pkg.priceUnit && <p className="text-xs text-slate-400">{pkg.priceUnit}</p>}
              </div>
              <div className="space-y-3 p-6">
                {deadlinePassed ? (
                  <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Pendaftaran gelombang ini telah ditutup. Hubungi kami untuk jadwal berikutnya.</p>
                ) : pkg.deadline ? (
                  <p className="flex items-center gap-2 text-sm text-slate-600"><CalendarClock className="size-4 text-amber-500" />Daftar sebelum <strong>{longDate(pkg.deadline)}</strong></p>
                ) : null}
                <Link
                  href={registerHref}
                  className="group relative inline-flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-navy-900 via-[#1e2f6b] to-navy-900 bg-[length:200%_100%] text-sm font-bold text-white shadow-lg shadow-navy-900/30 transition-all duration-500 hover:bg-[position:100%_0] hover:shadow-amber-500/30"
                >
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
                  {deadlinePassed ? "Tanya Jadwal Berikutnya" : "Daftar Sekarang"}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Button asChild variant="ghost" full className="border border-slate-200">
                  <Link href={`/contact?paket=${encodeURIComponent(pkg.name)}&tanya=1`}><MessageCircle className="size-4" />Konsultasi Dulu</Link>
                </Button>
                <ul className="space-y-2 border-t border-dashed border-slate-200 pt-4 text-xs text-slate-600">
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-emerald-500" />Sertifikat ber-QR terverifikasi</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-emerald-500" />{pkg.features.length} fasilitas termasuk</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-emerald-500" />Tim kami membalas di jam kerja</li>
                </ul>
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-2xl font-extrabold">Pelatihan Lainnya</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {related.map((o) => {
                const d = discountPercent(o.price, o.originalPrice);
                const r = averageRating(o.reviews);
                return (
                  <Link key={o.id} href={packageHref(o.id)} className="group flex flex-col rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:ring-amber-300">
                    <span className="text-xs font-bold uppercase tracking-wide text-amber-600">{o.category ?? "Pelatihan"}</span>
                    <h3 className="mt-2 line-clamp-2 text-lg font-extrabold group-hover:text-brand">{o.name}</h3>
                    {o.tagline && <p className="mt-1 line-clamp-2 text-sm text-muted">{o.tagline}</p>}
                    <div className="mt-auto flex items-end justify-between pt-5">
                      <div>
                        {d > 0 && <span className="mr-2 rounded-md bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-700">-{d}%</span>}
                        <span className="font-black">{o.price === null ? "Hubungi Kami" : formatRupiah(o.price)}</span>
                      </div>
                      {r !== null && <span className="flex items-center gap-1 text-xs font-semibold"><Star className="size-3.5 fill-amber-400 text-amber-400" />{r.toFixed(1)}</span>}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
