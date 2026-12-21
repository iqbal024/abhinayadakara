import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import { getPostBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

type PostPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch(() => null);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  await prisma.post.update({ where: { id: post.id }, data: { views: { increment: 1 } } });

  return (
    <article className="py-14">
      <Container className="max-w-3xl">
        <Link href="/blog" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-brand">
          <ArrowLeft className="size-3.5" />Kembali ke Blog
        </Link>
        <Badge>{post.category.name}</Badge>
        <h1 className="mt-4 text-3xl font-extrabold md:text-5xl">{post.title}</h1>
        <p className="mt-4 text-xs text-muted">oleh {post.author.name} · {formatDate(post.publishedAt)}</p>

        {post.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.coverImage} alt={post.title} className="mt-8 aspect-video w-full rounded-2xl object-cover" />
        )}

        {post.videoUrl && (
          <video src={post.videoUrl} controls preload="metadata" className="mt-6 w-full rounded-2xl bg-black" />
        )}

        <div className="mt-8 space-y-5 text-base leading-8 text-slate-700">
          {post.content.split(/\n{2,}/).map((paragraph, i) => (
            <p key={i} className="whitespace-pre-line">{paragraph}</p>
          ))}
        </div>
      </Container>
    </article>
  );
}
