import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { cn, formatDate } from "@/lib/utils";
import type { PostSummary } from "@/lib/queries";

type PostCardProps = { post: PostSummary; layout?: "vertical" | "horizontal" };

export function PostCard({ post, layout = "vertical" }: PostCardProps) {
  const horizontal = layout === "horizontal";
  return (
    <article className={cn("group h-full overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl", horizontal && "flex flex-col sm:flex-row")}>
      <Link href={`/blog/${post.slug}`} className={cn("relative block overflow-hidden bg-linear-to-br from-blue-100 to-slate-100", horizontal ? "aspect-video sm:aspect-auto sm:w-64" : "aspect-video")}>
        {post.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.coverImage} alt={post.title} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-blue-500/90 px-2.5 py-0.5 text-[10px] font-semibold text-white">{post.category.name}</span>
      </Link>
      <div className="flex-1 p-5">
        <p className="mb-1 text-xs text-muted">{formatDate(post.publishedAt)}</p>
        <h3 className="mb-2 line-clamp-2 text-base font-bold text-ink group-hover:text-brand">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-muted">{post.excerpt}</p>
        <div className="flex items-center gap-2 text-xs text-muted">
          <Avatar name={post.author.name} size="sm" className="size-6 text-[9px]" />
          <span>oleh {post.author.name}</span>
        </div>
      </div>
    </article>
  );
}
