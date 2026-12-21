import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PostRowActions } from "@/components/dashboard/post-row-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Artikel Blog" };

export default async function PostsPage() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true } } },
  });

  return (
    <>
      <DashboardPageHeader
        title="Artikel Blog"
        description="Kelola artikel yang tampil di halaman blog."
        action={<Button asChild><Link href="/dashboard/posts/new"><Plus className="size-4" />Artikel Baru</Link></Button>}
      />
      {posts.length === 0 ? (
        <EmptyState title="Belum ada artikel" description="Klik “Artikel Baru” untuk mulai menulis." />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-muted">
              <tr><th className="p-4">Judul</th><th className="p-4">Kategori</th><th className="p-4">Status</th><th className="p-4">Tanggal</th><th className="p-4" /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {posts.map((post) => (
                <tr key={post.id}>
                  <td className="max-w-xs truncate p-4 font-semibold">{post.title}</td>
                  <td className="p-4">{post.category.name}</td>
                  <td className="p-4"><Badge tone={post.published ? "green" : "slate"}>{post.published ? "Terbit" : "Draf"}</Badge></td>
                  <td className="p-4 text-muted">{formatDate(post.publishedAt ?? post.createdAt)}</td>
                  <td className="p-4"><PostRowActions id={post.id} published={post.published} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
