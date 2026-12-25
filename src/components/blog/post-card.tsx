import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import type { PostSummary } from "@/lib/queries";
import { formatDate } from "@/lib/utils";
import { PostCover } from "./post-cover";

type PostCardProps = { post: PostSummary; layout?: "vertical" | "horizontal" | "feature" };

/**
 * Kartu artikel bergaya editorial.
 * - vertical: grid utama
 * - horizontal: daftar ringkas (thumbnail kecil)
 * - feature: kartu sorotan besar dengan teks di atas gambar
 */
export function PostCard({ post, layout = "vertical" }: PostCardProps) {
  const href = `/blog/${post.slug}`;

  if (layout === "feature") {
    return (
      <article className="group relative h-full min-h-[26rem] overflow-hidden rounded-3xl shadow-[0_30px_60px_-30px_rgba(10,17,40,0.6)]">
        <PostCover src={post.coverImage} alt={post.title} category={post.category.name} className="absolute inset-0" imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/60 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-7 text-white md:p-10">
          <span className="mb-4 w-fit rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-navy-900">{post.category.name}</span>
          <h2 className="font-display text-3xl font-semibold leading-[1.15] md:text-4xl">
            <Link href={href} className="after:absolute after:inset-0">{post.title}</Link>
          </h2>
          <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-relaxed text-slate-300 md:text-base">{post.excerpt}</p>
          <div className="mt-6 flex items-center gap-3 text-xs text-slate-300">
            <Avatar name={post.author.name} size="sm" className="size-8 text-[10px] ring-2 ring-white/20" />
            <span className="font-semibold text-white">{post.author.name}</span>
            <span className="size-1 rounded-full bg-slate-400" />
            <time>{formatDate(post.publishedAt)}</time>
          </div>
        </div>
      </article>
    );
  }

  if (layout === "horizontal") {
    return (
      <article className="group relative flex gap-4">
        <PostCover src={post.coverImage} alt={post.title} category={post.category.name} className="aspect-square w-24 shrink-0 rounded-2xl sm:w-28" imgClassName="transition-transform duration-700 group-hover:scale-110" />
        <div className="min-w-0 py-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-brand">{post.category.name}</p>
          <h3 className="mt-1 line-clamp-2 font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
            <Link href={href} className="after:absolute after:inset-0">{post.title}</Link>
          </h3>
          <time className="mt-1 block text-xs text-muted">{formatDate(post.publishedAt)}</time>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative overflow-hidden rounded-2xl">
        <PostCover src={post.coverImage} alt={post.title} category={post.category.name} className="aspect-[16/10]" imgClassName="transition-transform duration-[1000ms] ease-out group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-navy-900 backdrop-blur">{post.category.name}</span>
        <span className="absolute bottom-3 right-3 flex size-10 translate-y-3 items-center justify-center rounded-full bg-white text-navy-900 opacity-0 shadow-lg transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
        </span>
      </div>
      <div className="flex flex-1 flex-col pt-5">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
          <time>{formatDate(post.publishedAt)}</time>
          <span className="size-1 rounded-full bg-slate-300" />
          <span className="truncate">{post.author.name}</span>
        </p>
        <h3 className="mt-2 line-clamp-2 font-display text-xl font-semibold leading-snug text-ink">
          <Link href={href} className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 after:absolute after:inset-0 group-hover:bg-[length:100%_1px]">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{post.excerpt}</p>
      </div>
    </article>
  );
}
