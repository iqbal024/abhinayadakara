import type { Metadata } from "next";
import { markMessageRead } from "@/actions/post";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Pesan Masuk" };

export default async function MessagesPage() {
  const messages = await prisma.message.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <>
      <DashboardPageHeader title="Pesan Masuk" description="Pesan dari formulir halaman Kontak." />
      {messages.length === 0 ? (
        <EmptyState title="Belum ada pesan" />
      ) : (
        <ul className="space-y-4">
          {messages.map((m) => (
            <li key={m.id} className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="font-bold">{m.subject}</h2>
                  {!m.read && <Badge tone="amber">Baru</Badge>}
                </div>
                <span className="text-xs text-muted">{formatDate(m.createdAt)}</span>
              </div>
              <p className="mb-3 text-xs text-muted">{m.name} · {m.email}</p>
              <p className="whitespace-pre-line text-sm text-slate-700">{m.body}</p>
              {!m.read && (
                <form action={markMessageRead.bind(null, m.id)} className="mt-4">
                  <Button type="submit" size="sm" variant="ghost" className="border border-slate-200">Tandai dibaca</Button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
