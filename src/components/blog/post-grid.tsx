import type { PostSummary } from "@/lib/queries";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";
import { PostCard } from "./post-card";

export function PostGrid({ posts, columns = 3, emptyTitle = "Belum ada artikel", emptyDescription = "Artikel yang dipublikasikan dari dashboard akan tampil di sini." }: { posts: PostSummary[]; columns?: 2 | 3; emptyTitle?: string; emptyDescription?: string }) {
  if (posts.length === 0) return <EmptyState title={emptyTitle} description={emptyDescription} />;
  return (
    <div className={cn("grid gap-x-8 gap-y-12 sm:grid-cols-2", columns === 3 && "lg:grid-cols-3")}>
      {posts.map((post, i) => (
        <Reveal key={post.id} delay={(i % columns) * 90}>
          <PostCard post={post} />
        </Reveal>
      ))}
    </div>
  );
}
