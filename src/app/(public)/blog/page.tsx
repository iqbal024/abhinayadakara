import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { PostGrid } from "@/components/blog/post-grid";
import { PostCard } from "@/components/blog/post-card";
import { cn, formatDate } from "@/lib/utils";
import { getCategoriesWithCount, getPopularPosts, getPublishedPosts, safe } from "@/lib/queries";

export const metadata: Metadata = { title: "Blog" };
export const dynamic = "force-dynamic";

type BlogPageProps = { searchParams: Promise<{ category?: string }> };

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { category } = await searchParams;
  const [posts, categories, popular] = await Promise.all([
    safe(getPublishedPosts({ category }), []),
    safe(getCategoriesWithCount(), []),
    safe(getPopularPosts(5), []),
  ]);

  const [featured, ...rest] = posts;

  return (
    <>
      <PageHero breadcrumb="Blog" title="Blog &" highlight="Artikel" description="Informasi, inspirasi, dan wawasan terbaru seputar pendidikan dan pengembangan SDM." />

      <Section tone="surface" className="py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
          <div className="space-y-8">
            {featured && !category && <PostCard post={featured} layout="horizontal" />}
            <PostGrid posts={category ? posts : rest} />
          </div>

          <aside className="space-y-8">
            <div>
              <h3 className="mb-4 text-base font-bold">Kategori</h3>
              <ul className="space-y-2">
                <CategoryLink href="/blog" label="Semua" active={!category} />
                {categories.map((c) => (
                  <CategoryLink key={c.id} href={`/blog?category=${c.slug}`} label={`${c.name} (${c._count.posts})`} active={category === c.slug} />
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-base font-bold">Postingan Populer</h3>
              <ul className="space-y-4">
                {popular.map((p) => (
                  <li key={p.id}>
                    <Link href={`/blog/${p.slug}`} className="text-sm font-semibold leading-snug hover:text-brand">{p.title}</Link>
                    <p className="text-[11px] text-muted">{formatDate(p.publishedAt)}</p>
                  </li>
                ))}
                {popular.length === 0 && <li className="text-xs text-muted">Belum ada data.</li>}
              </ul>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}

function CategoryLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <li>
      <Link href={href} className={cn("block rounded-md px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors", active ? "bg-brand" : "bg-slate-400 hover:bg-slate-500")}>
        {label}
      </Link>
    </li>
  );
}
