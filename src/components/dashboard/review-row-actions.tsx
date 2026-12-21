import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { deleteReview, toggleReview } from "@/actions/review";
import { Button } from "@/components/ui/button";

export function ReviewRowActions({ id, published }: { id: string; published: boolean }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <form action={toggleReview.bind(null, id)}>
        <Button type="submit" size="sm" variant="ghost" className="border border-slate-200">{published ? "Sembunyikan" : "Tampilkan"}</Button>
      </form>
      <Button asChild size="sm" variant="ghost" className="border border-slate-200">
        <Link href={`/dashboard/reviews/${id}/edit`} aria-label="Edit"><Pencil className="size-4" /></Link>
      </Button>
      <form action={deleteReview.bind(null, id)}>
        <Button type="submit" size="sm" variant="danger" aria-label="Hapus"><Trash2 className="size-4" /></Button>
      </form>
    </div>
  );
}
