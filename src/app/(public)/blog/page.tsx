import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, Search, Sparkles, TrendingUp } from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import { PostGrid } from "@/components/blog/post-grid";
import { Container } from "@/components/layout/container";
import { getBlogPosts, getCategoriesWithCount, getPopularPosts, safe } from "@/lib/queries";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Blog",
  description: "Informasi, inspirasi, dan wawasan terbaru seputar pendidikan dan pengembangan SDM.",
};
export const dynamic = "force-dynamic";

const PAGE_SIZE = 9;

type BlogPageProps = { searchParams: Promise<{ category?: string; q?: string; page?: string }> };

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const sp = await searchParams;
  const category = sp.category?.slice(0, 80) || undefined;
  const q = sp.q?.trim().slice(0, 80) || undefined;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const showFeatured = !category && !q && page === 1;

  const [list, categories, popular] = await Promise.all([
    // Halaman 1 tanpa filter: 4 artikel teratas jadi sorotan, sisanya grid.
    safe(getBlogPosts({ category, q, page, pageSize: showFeatured ? PAGE_SIZE + 4 : PAGE_SIZE }), { posts: [], total: 0, pages: 1 }),
    safe(getCategoriesWithCount(), []),
    safe(getPopularPosts(5), []),
  ]);

  const [featured, ...sideFeatured] = showFeatured ? list.posts.slice(0, 4) : [];
  const gridPosts = showFeatured ? list.posts.slice(4) : list.posts;
  const totalAll = categories.reduce((n, c) => n + c._count.posts, 0);
  const activeCategory = categories.find((c) => c.slug === category);

  const href = (params: { category?: string; q?: string; page?: number }) => {
    const usp = new URLSearchParams();
    if (params.category) usp.set("category", params.category);
    if (params.q) usp.set("q", params.q);
    if (params.page && params.page > 1) usp.set("page", String(params.page));
    const s = usp.toString();
    return s ? `/blog?${s}` : "/blog";
  };

  return (
    <>
      {/* Header editorial */}
      <header className="relative overflow-hidden bg-navy-950 pb-16 pt-14 text-white md:pb-20 md:pt-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(251,191,36,0.14),transparent_45%),radial-gradient(circle_at_10%_100%,rgba(59,130,246,0.22),transparent_55%)]" />
        <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] [background-size:48px_48px]" />
        <Container className="relative">
          <nav aria-label="Breadcrumb" className="animate-fade-up mb-10 flex items-center gap-2 text-xs text-slate-400">
            <Link href="/" className="font-medium text-slate-200 hover:text-white">Beranda</Link>
            <ChevronRight className="size-3" />
            <span>Blog</span>
          </nav>
          <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_26rem]">
            <div>
              <p className="animate-fade-up mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-amber-300 [animation-delay:80ms]">
                <span className="h-px w-8 bg-amber-300" />Blog &amp; Artikel
              </p>
              <h1 className="animate-fade-up font-display text-5xl font-medium leading-[1.05] tracking-tight [animation-delay:160ms] md:text-7xl">
                Wawasan untuk <em className="font-normal text-amber-300">pendidik</em> &amp; pembelajar
              </h1>
              <p className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-slate-300 [animation-delay:240ms]">
                Informasi, inspirasi, dan gagasan terbaru seputar pendidikan dan pengembangan sumber daya manusia Indonesia.
              </p>
            </div>
            <form action="/blog" className="animate-fade-up relative [animation-delay:320ms]" role="search">
              {category && <input type="hidden" name="category" value={category} />}
              <Search className="absolute left-5 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
              <input
                name="q"
                defaultValue={q}
                placeholder="Cari artikel..."
                aria-label="Cari artikel"
                className="h-14 w-full rounded-full border border-white/15 bg-white/[0.06] pl-13 pr-32 text-sm text-white placeholder:text-slate-400 backdrop-blur transition focus:border-amber-300/60 focus:bg-white/10 focus:outline-none"
              />
              <button type="submit" className="absolute right-2 top-1/2 h-10 -translate-y-1/2 cursor-pointer rounded-full bg-white px-5 text-sm font-bold text-navy-900 transition hover:bg-amber-300">Cari</button>
            </form>
          </div>
        </Container>
      </header>

      {/* Kategori */}
      <div className="sticky top-16 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg">
        <Container>
          <nav aria-label="Kategori" className="-mx-1 flex gap-1 overflow-x-auto py-3 [scrollbar-width:none]">
            <CategoryPill href={href({ q })} label="Semua" count={totalAll} active={!category} />
            {categories.filter((c) => c._count.posts > 0).map((c) => (
              <CategoryPill key={c.id} href={href({ category: c.slug, q })} label={c.name} count={c._count.posts} active={category === c.slug} />
            ))}
          </nav>
        </Container>
      </div>

      <section className="bg-[#fbfaf7] py-14 md:py-20">
        <Container>
          {/* Sorotan */}
          {featured && (
            <div className="mb-20 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              <PostCard post={featured} layout="feature" />
              {sideFeatured.length > 0 && (
                <div className="flex flex-col">
                  <p className="mb-6 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-muted">
                    <Sparkles className="size-3.5 text-amber-500" />Sorotan Lainnya
                  </p>
                  <div className="flex flex-1 flex-col justify-between gap-6 divide-y divide-slate-200 [&>*:not(:first-child)]:pt-6">
                    {sideFeatured.map((p) => <PostCard key={p.id} post={p} layout="horizontal" />)}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-5">
                <div>
                  <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl">
                    {q ? <>Hasil untuk <em className="text-brand">“{q}”</em></> : activeCategory ? activeCategory.name : "Artikel Terbaru"}
                  </h2>
                  <p className="mt-1 text-sm text-muted">{list.total} artikel{activeCategory && q ? ` di ${activeCategory.name}` : ""}</p>
                </div>
                {(q || category) && (
                  <Link href="/blog" className="text-sm font-semibold text-brand hover:underline">Hapus filter</Link>
                )}
              </div>

              <PostGrid
                posts={gridPosts}
                columns={2}
                emptyTitle={q ? "Artikel tidak ditemukan" : "Belum ada artikel"}
                emptyDescription={q ? "Coba kata kunci lain atau pilih kategori berbeda." : "Artikel yang dipublikasikan dari dashboard akan tampil di sini."}
              />

              {list.pages > 1 && (
                <nav aria-label="Halaman" className="mt-16 flex items-center justify-center gap-2">
                  <PageLink href={href({ category, q, page: page - 1 })} disabled={page <= 1} label="Sebelumnya"><ArrowLeft className="size-4" /></PageLink>
                  {Array.from({ length: list.pages }, (_, i) => i + 1)
                    .filter((n) => n === 1 || n === list.pages || Math.abs(n - page) <= 1)
                    .map((n, i, arr) => (
                      <span key={n} className="flex items-center gap-2">
                        {i > 0 && n - arr[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
                        <PageLink href={href({ category, q, page: n })} active={n === page} label={`Halaman ${n}`}>{n}</PageLink>
                      </span>
                    ))}
                  <PageLink href={href({ category, q, page: page + 1 })} disabled={page >= list.pages} label="Berikutnya"><ArrowRight className="size-4" /></PageLink>
                </nav>
              )}
            </div>

            <aside className="space-y-10 lg:sticky lg:top-36 lg:self-start">
              {popular.length > 0 && (
                <div>
                  <h3 className="mb-6 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-muted">
                    <TrendingUp className="size-3.5 text-amber-500" />Paling Banyak Dibaca
                  </h3>
                  <ol className="space-y-6">
                    {popular.map((p, i) => (
                      <li key={p.id} className="group relative flex gap-4">
                        <span className="font-display text-4xl font-light leading-none text-slate-300 transition-colors group-hover:text-amber-500">{String(i + 1).padStart(2, "0")}</span>
                        <div className="min-w-0 border-b border-slate-200 pb-5">
                          <Link href={`/blog/${p.slug}`} className="line-clamp-2 font-display text-[17px] font-semibold leading-snug text-ink transition-colors after:absolute after:inset-0 group-hover:text-brand">{p.title}</Link>
                          <p className="mt-1.5 text-xs text-muted">{p.category.name} · {formatDate(p.publishedAt)}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="relative overflow-hidden rounded-3xl bg-navy-900 p-7 text-white">
                <div className="absolute -right-12 -top-12 size-40 rounded-full bg-amber-400/20 blur-2xl" />
                <p className="relative text-[11px] font-bold uppercase tracking-[0.25em] text-amber-300">Program Kami</p>
                <p className="relative mt-3 font-display text-2xl font-medium leading-snug">Ubah wawasan jadi keterampilan nyata.</p>
                <p className="relative mt-2 text-sm text-slate-300">Ikuti pelatihan bersertifikat dari Yayasan Abhinaya Dakara Indonesia.</p>
                <Link href="/training" className="relative mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-navy-900 transition hover:bg-amber-300">
                  Lihat Pelatihan <ArrowRight className="size-4" />
                </Link>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}

function CategoryPill({ href, label, count, active }: { href: string; label: string; count: number; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition",
        active ? "bg-navy-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-ink",
      )}
    >
      {label}
      <span className={cn("rounded-full px-1.5 text-[10px] font-bold", active ? "bg-white/15" : "bg-slate-100 text-slate-500")}>{count}</span>
    </Link>
  );
}

function PageLink({ href, label, active, disabled, children }: { href: string; label: string; active?: boolean; disabled?: boolean; children: React.ReactNode }) {
  if (disabled) return <span aria-hidden className="flex size-11 items-center justify-center rounded-full border border-slate-200 text-slate-300">{children}</span>;
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn("flex size-11 items-center justify-center rounded-full text-sm font-bold transition", active ? "bg-navy-900 text-white" : "border border-slate-200 bg-white text-ink hover:border-navy-900")}
    >
      {children}
    </Link>
  );
}
