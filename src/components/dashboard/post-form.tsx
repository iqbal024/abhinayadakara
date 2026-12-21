"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createPost, updatePost } from "@/actions/post";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FormField } from "@/components/ui/form-field";
import { Input, Textarea } from "@/components/ui/input";
import { MediaUpload } from "@/components/forms/media-upload";

type PostFormProps = {
  categories: string[];
  post?: {
    id: string;
    title: string;
    excerpt: string;
    content: string;
    coverImage: string | null;
    videoUrl: string | null;
    published: boolean;
    category: { name: string };
  };
};

export function PostForm({ post, categories }: PostFormProps) {
  const action = post ? updatePost.bind(null, post.id) : createPost;
  const [state, formAction, pending] = useActionState(action, {});
  const err = (key: string) => state.errors?.[key]?.[0];

  return (
    <form action={formAction} className="max-w-3xl space-y-5 rounded-2xl bg-white p-8 shadow-sm">
      <FormField label="Judul" required error={err("title")}>
        <Input name="title" defaultValue={post?.title} required />
      </FormField>
      <div>
        <FormField label="Kategori" required error={err("categoryName")}>
          <Input name="categoryName" list="categories" defaultValue={post?.category.name} placeholder="Pilih atau ketik kategori baru" required />
          <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        </FormField>
      </div>
      <MediaUpload name="coverImage" kind="image" label="Gambar Sampul" defaultValue={post?.coverImage} error={err("coverImage")} />
      <MediaUpload name="videoUrl" kind="video" label="Video (opsional)" defaultValue={post?.videoUrl} error={err("videoUrl")} />
      <FormField label="Ringkasan" required error={err("excerpt")}>
        <Textarea name="excerpt" rows={3} defaultValue={post?.excerpt} maxLength={300} required />
      </FormField>
      <FormField label="Konten (pisahkan paragraf dengan baris kosong)" required error={err("content")}>
        <Textarea name="content" rows={14} defaultValue={post?.content} required />
      </FormField>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="published" defaultChecked={post?.published} className="size-4 accent-blue-500" />
        Publikasikan sekarang
      </label>
      <FormAlert state={state} />
      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>{pending ? "Menyimpan..." : post ? "Simpan Perubahan" : "Buat Artikel"}</Button>
        <Button asChild variant="ghost"><Link href="/dashboard/posts">Batal</Link></Button>
      </div>
    </form>
  );
}
