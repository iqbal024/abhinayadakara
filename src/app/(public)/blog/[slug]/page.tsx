import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, ChevronRight, Clock, Eye } from "lucide-react";
import { ArticleBody, readingMinutes } from "@/components/blog/article-body";
import { PostCard } from "@/components/blog/post-card";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { ShareButtons } from "@/components/blog/share-buttons";
import { Container } from "@/components/layout/container";
import { Avatar } from "@/components/ui/avatar";
import { prisma } from "@/lib/prisma";
import { getPostBySlug, getRelatedPosts, safe } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PostPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch(() => null);
  return post
    ? { title: post.title, description: post.excerpt, openGraph: { title: post.title, description: post.excerpt, type: "article", images: post.coverImage ? [post.coverImage] : undefined } }
    : {};
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const [, related] = await Promise.all([
    // Gagal menambah hitungan baca tidak boleh membuat artikel gagal tampil.
    prisma.post.update({ where: { id: post.id }, data: { views: { increment: 1 } } }).catch(() => null),
    safe(getRelatedPosts(post.categoryId, post.id, 3), []),
  ]);
  const minutes = readingMinutes(post.content);

  return (
    <>
      <ReadingProgress targetId="article-body" />
      <article className="bg-[#fbfaf7]">
        {/* Kepala artikel */}
        <header className="relative overflow-hidden pb-14 pt-12 md:pt-16">
          <div className="absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.10),transparent_60%)]" />
          <Container className="relative max-w-4xl text-center">
            <nav aria-label="Breadcrumb" className="animate-fade-up mb-8 flex items-center justify-center gap-2 text-xs text-muted">
              <Link href="/" className="hover:text-ink">Beranda</Link>
              <ChevronRight className="size-3" />
              <Link href="/blog" className="hover:text-ink">Blog</Link>
              <ChevronRight className="size-3" />
              <Link href={`/blog?category=${post.category.slug}`} className="font-semibold text-brand hover:underline">{post.category.name}</Link>
            </nav>
            <h1 className="animate-fade-up font-display text-4xl font-medium leading-[1.1] tracking-tight text-ink [animation-delay:100ms] md:text-6xl">{post.title}</h1>
            {post.excerpt && <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 [animation-delay:180ms] md:text-xl">{post.excerpt}</p>}
            <div className="animate-fade-up mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm text-muted [animation-delay:260ms]">
              <span className="flex items-center gap-2.5">
                <Avatar name={post.author.name} size="sm" className="size-9 text-[11px]" />
                <span className="font-semibold text-ink">{post.author.name}</span>
              </span>
              <span className="hidden h-4 w-px bg-slate-300 sm:block" />
              <span className="flex items-center gap-1.5"><CalendarDays className="size-4" />{formatDate(post.publishedAt)}</span>
              <span className="flex items-center gap-1.5"><Clock className="size-4" />{minutes} menit baca</span>
              <span className="flex items-center gap-1.5"><Eye className="size-4" />{(post.views + 1).toLocaleString("id-ID")} kali dibaca</span>
            </div>
          </Container>
        </header>

        {(post.coverImage || post.videoUrl) && (
          <Container className="max-w-5xl">
            {post.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.coverImage} alt={post.title} className="animate-fade-up aspect-[16/9] w-full rounded-3xl object-cover shadow-[0_40px_80px_-40px_rgba(10,17,40,0.55)] [animation-delay:320ms]" />
            )}
            {post.videoUrl && <video src={post.videoUrl} controls preload="metadata" className="mt-6 w-full rounded-3xl bg-black" />}
          </Container>
        )}

        {/* Isi */}
        <Container className="max-w-5xl py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[4rem_minmax(0,1fr)_4rem]">
            <aside className="hidden lg:block">
              <div className="sticky top-28 flex flex-col items-center gap-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted [writing-mode:vertical-rl] rotate-180">Bagikan</span>
                <ShareButtons title={post.title} vertical />
              </div>
            </aside>
            <div id="article-body" className="mx-auto w-full max-w-[68ch]">
              <ArticleBody content={post.content} />

              <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-6">
                <Link href={`/blog?category=${post.category.slug}`} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink ring-1 ring-slate-200 transition hover:ring-navy-900">
                  #{post.category.name}
                </Link>
                <div className="flex items-center gap-3 lg:hidden">
                  <span className="text-xs font-semibold text-muted">Bagikan</span>
                  <ShareButtons title={post.title} />
                </div>
              </div>

              <div className="mt-10 flex items-center gap-5 rounded-3xl bg-white p-6 ring-1 ring-slate-100">
                <Avatar name={post.author.name} size="lg" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">Ditulis oleh</p>
                  <p className="font-display text-xl font-semibold text-ink">{post.author.name}</p>
                  <p className="text-sm text-muted">Yayasan Abhinaya Dakara Indonesia</p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </article>

      {related.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-16 md:py-20">
          <Container>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-600">Baca Juga</p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-ink md:text-4xl">Artikel terkait</h2>
              </div>
              <Link href="/blog" className="flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-brand">Semua artikel <ArrowRight className="size-4" /></Link>
            </div>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          </Container>
        </section>
      )}

      <div className="bg-[#fbfaf7] py-10 text-center">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft className="size-4" />Kembali ke Blog</Link>
      </div>
    </>
  );
}
