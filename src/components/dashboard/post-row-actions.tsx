import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { deletePost, togglePublish } from "@/actions/post";
import { Button } from "@/components/ui/button";

export function PostRowActions({ id, published }: { id: string; published: boolean }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <form action={togglePublish.bind(null, id)}>
        <Button type="submit" size="sm" variant="ghost" className="border border-slate-200">
          {published ? "Tarik" : "Publikasi"}
        </Button>
      </form>
      <Button asChild size="sm" variant="ghost" className="border border-slate-200">
        <Link href={`/dashboard/posts/${id}/edit`} aria-label="Edit"><Pencil className="size-4" /></Link>
      </Button>
      <form action={deletePost.bind(null, id)}>
        <Button type="submit" size="sm" variant="danger" aria-label="Hapus"><Trash2 className="size-4" /></Button>
      </form>
    </div>
  );
}
