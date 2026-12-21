"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createReview, updateReview } from "@/actions/review";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FormField } from "@/components/ui/form-field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { MediaUpload } from "@/components/forms/media-upload";

type ReviewFormProps = {
  packages: { id: string; name: string }[];
  review?: {
    id: string;
    name: string;
    role: string | null;
    content: string;
    rating: number;
    photo: string | null;
    packageId: string | null;
    published: boolean;
  };
};

export function ReviewForm({ review, packages }: ReviewFormProps) {
  const action = review ? updateReview.bind(null, review.id) : createReview;
  const [state, formAction, pending] = useActionState(action, {});
  const err = (key: string) => state.errors?.[key]?.[0];

  return (
    <form action={formAction} className="max-w-3xl space-y-5 rounded-2xl bg-white p-8 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Nama Pengulas" required error={err("name")}>
          <Input name="name" defaultValue={review?.name} required />
        </FormField>
        <FormField label="Jabatan / Instansi" error={err("role")}>
          <Input name="role" defaultValue={review?.role ?? ""} placeholder="Contoh: Guru SDN 1 Jakarta" />
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Paket yang Diikuti" error={err("packageId")}>
          <Select name="packageId" defaultValue={review?.packageId ?? ""}>
            <option value="">— Tidak dikaitkan —</option>
            {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
        </FormField>
        <FormField label="Rating" required error={err("rating")}>
          <Select name="rating" defaultValue={String(review?.rating ?? 5)}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}
          </Select>
        </FormField>
      </div>
      <FormField label="Isi Ulasan" required error={err("content")}>
        <Textarea name="content" rows={5} maxLength={600} defaultValue={review?.content} required />
      </FormField>
      <MediaUpload name="photo" kind="image" label="Foto (opsional)" defaultValue={review?.photo} error={err("photo")} />
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="published" defaultChecked={review ? review.published : true} className="size-4 accent-blue-500" />
        Tampilkan di website
      </label>
      <FormAlert state={state} />
      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>{pending ? "Menyimpan..." : review ? "Simpan Perubahan" : "Tambah Ulasan"}</Button>
        <Button asChild variant="ghost"><Link href="/dashboard/reviews">Batal</Link></Button>
      </div>
    </form>
  );
}
