import type { PostSummary } from "@/lib/queries";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";
import { PostCard } from "./post-card";

export function PostGrid({ posts }: { posts: PostSummary[] }) {
  if (posts.length === 0) {
    return <EmptyState title="Belum ada artikel" description="Artikel yang dipublikasikan dari dashboard akan tampil di sini." />;
  }
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post, i) => <Reveal key={post.id} delay={(i % 3) * 90}><PostCard post={post} /></Reveal>)}
    </div>
  );
}
