"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createPackage, updatePackage } from "@/actions/package";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FormField } from "@/components/ui/form-field";
import { Input, Textarea } from "@/components/ui/input";
import { MediaUpload } from "@/components/forms/media-upload";

/** Date -> "YYYY-MM-DD" (zona WIB) untuk input type=date. */
const toDateInput = (d?: Date | null) => (d ? new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10) : "");

type PackageFormProps = {
  pkg?: {
    id: string;
    name: string;
    tagline: string | null;
    description?: string | null;
    price: number | null;
    priceUnit: string | null;
    features: string[];
    highlighted: boolean;
    published: boolean;
    sortOrder: number;
    originalPrice: number | null;
    category: string | null;
    badge: string | null;
    duration: string | null;
    level: string | null;
    startDate: Date | null;
    deadline: Date | null;
    instructorName: string | null;
    instructorTitle: string | null;
    instructorPhoto: string | null;
  };
};

export function PackageForm({ pkg }: PackageFormProps) {
  const action = pkg ? updatePackage.bind(null, pkg.id) : createPackage;
  const [state, formAction, pending] = useActionState(action, {});
  const err = (key: string) => state.errors?.[key]?.[0];

  return (
    <form action={formAction} className="max-w-3xl space-y-5 rounded-2xl bg-white p-8 shadow-sm">
      <FormField label="Nama Paket" required error={err("name")}>
        <Input name="name" defaultValue={pkg?.name} placeholder="Contoh: Paket Reguler" required />
      </FormField>
      <FormField label="Deskripsi Singkat" error={err("tagline")}>
        <Input name="tagline" defaultValue={pkg?.tagline ?? ""} maxLength={140} placeholder="Contoh: Cocok untuk individu" />
      </FormField>
      <FormField label="Deskripsi Lengkap (halaman detail)" error={err("description")}>
        <Textarea name="description" rows={6} maxLength={5000} defaultValue={pkg?.description ?? ""} placeholder={"Jelaskan tujuan, materi, sasaran peserta, dan output pelatihan.\nBaris kosong = paragraf baru."} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Harga (Rp)" error={err("price")}>
          <Input name="price" inputMode="numeric" defaultValue={pkg?.price ?? ""} placeholder="Kosong = Hubungi Kami" />
        </FormField>
        <FormField label="Satuan Harga" error={err("priceUnit")}>
          <Input name="priceUnit" defaultValue={pkg?.priceUnit ?? ""} placeholder="/ peserta" />
        </FormField>
        <FormField label="Urutan" error={err("sortOrder")}>
          <Input name="sortOrder" inputMode="numeric" defaultValue={pkg?.sortOrder ?? 0} placeholder="0" />
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Harga Coret (Rp)" error={err("originalPrice")}>
          <Input name="originalPrice" inputMode="numeric" defaultValue={pkg?.originalPrice ?? ""} placeholder="Kosong = tanpa diskon" />
        </FormField>
        <FormField label="Label Kartu" error={err("category")}>
          <Input name="category" defaultValue={pkg?.category ?? ""} maxLength={40} placeholder="Contoh: Mini Bootcamp" />
        </FormField>
        <FormField label="Lencana Emas" error={err("badge")}>
          <Input name="badge" defaultValue={pkg?.badge ?? ""} maxLength={60} placeholder="Contoh: Sertifikasi Nasional BNSP" />
        </FormField>
        <FormField label="Level" error={err("level")}>
          <Input name="level" defaultValue={pkg?.level ?? ""} maxLength={40} placeholder="Contoh: Basic to Advanced" />
        </FormField>
        <FormField label="Durasi" error={err("duration")}>
          <Input name="duration" defaultValue={pkg?.duration ?? ""} maxLength={40} placeholder="Contoh: 22 hari" />
        </FormField>
        <FormField label="Kelas Dimulai" error={err("startDate")}>
          <Input type="date" name="startDate" defaultValue={toDateInput(pkg?.startDate)} />
        </FormField>
        <FormField label="Batas Pendaftaran" error={err("deadline")}>
          <Input type="date" name="deadline" defaultValue={toDateInput(pkg?.deadline)} />
        </FormField>
      </div>
      <div className="space-y-4 rounded-xl border border-slate-100 bg-slate-50/60 p-5">
        <p className="text-sm font-bold">Instruktur</p>
        <FormField label="Nama Instruktur" error={err("instructorName")}>
          <Input name="instructorName" defaultValue={pkg?.instructorName ?? ""} maxLength={80} placeholder="Contoh: Candra Oktavianto" />
        </FormField>
        <FormField label="Jabatan & Pengalaman" error={err("instructorTitle")}>
          <Textarea name="instructorTitle" rows={3} defaultValue={pkg?.instructorTitle ?? ""} maxLength={160} placeholder="Senior QA Engineer, PT. Contoh | 10+ tahun pengalaman" />
        </FormField>
        <MediaUpload name="instructorPhoto" kind="image" label="Foto Instruktur (opsional)" defaultValue={pkg?.instructorPhoto} error={err("instructorPhoto")} />
      </div>
      <FormField label="Fasilitas (satu per baris, maks 12)" required error={err("features")}>
        <Textarea name="features" rows={7} defaultValue={pkg?.features.join("\n")} placeholder={"Materi pelatihan\nSertifikat\nPendampingan"} required />
      </FormField>
      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="highlighted" defaultChecked={pkg?.highlighted} className="size-4 accent-blue-500" />
          Tandai “Terpopuler”
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="published" defaultChecked={pkg ? pkg.published : true} className="size-4 accent-blue-500" />
          Tampilkan di website
        </label>
      </div>
      <FormAlert state={state} />
      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>{pending ? "Menyimpan..." : pkg ? "Simpan Perubahan" : "Buat Paket"}</Button>
        <Button asChild variant="ghost"><Link href="/dashboard/packages">Batal</Link></Button>
      </div>
    </form>
  );
}
