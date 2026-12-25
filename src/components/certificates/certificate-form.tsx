"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { User, Users } from "lucide-react";
import { createCertificate, createCertificatesBulk, updateCertificate } from "@/actions/certificate";
import { MediaUpload } from "@/components/forms/media-upload";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FormField } from "@/components/ui/form-field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { certificateDefaults, certificatePredicates, certificateRoles, MAX_BULK_RECIPIENTS } from "@/config/certificate";
import { cn } from "@/lib/utils";
import { CertificateView } from "./certificate-view";

export type CertificateFormValues = {
  id: string;
  recipientName: string;
  nip: string | null;
  role: string;
  predicate: string | null;
  trainingTitle: string;
  trainingSubtitle: string | null;
  organizer: string;
  location: string | null;
  startDate: string;
  endDate: string | null;
  signerName: string;
  signerTitle: string;
  signatureImage: string | null;
  packageId: string | null;
  number: string | null;
  status: "DRAFT" | "ISSUED" | "REVOKED";
};

type PackageOption = { id: string; name: string; startDate: string | null };

/** QR contoh untuk pratinjau (QR asli dibuat server setelah disimpan). */
const PREVIEW_QR = `<svg viewBox="0 0 10 10" xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" fill="#f1f5f9"/><text x="5" y="5.6" font-size="1.6" text-anchor="middle" fill="#94a3b8" font-family="sans-serif">QR</text></svg>`;

const toDate = (v: string) => (v ? new Date(`${v}T00:00:00+07:00`) : null);

export function CertificateForm({ certificate, packages }: { certificate?: CertificateFormValues; packages: PackageOption[] }) {
  const editing = Boolean(certificate);
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const action = certificate ? updateCertificate.bind(null, certificate.id) : mode === "single" ? createCertificate : createCertificatesBulk;
  const [state, formAction, pending] = useActionState(action, {});
  const err = (key: string) => state.errors?.[key]?.[0];

  // State terkontrol untuk pratinjau langsung.
  const [v, setV] = useState({
    packageId: certificate?.packageId ?? "",
    recipientName: certificate?.recipientName ?? "",
    nip: certificate?.nip ?? "",
    role: certificate?.role ?? certificateDefaults.role,
    predicate: certificate?.predicate ?? "",
    trainingTitle: certificate?.trainingTitle ?? "",
    trainingSubtitle: certificate?.trainingSubtitle ?? "",
    organizer: certificate?.organizer ?? certificateDefaults.organizer,
    location: certificate?.location ?? "",
    startDate: certificate?.startDate ?? "",
    endDate: certificate?.endDate ?? "",
    signerName: certificate?.signerName ?? certificateDefaults.signerName,
    signerTitle: certificate?.signerTitle ?? certificateDefaults.signerTitle,
    recipients: "",
  });
  const [signature, setSignature] = useState(certificate?.signatureImage ?? "");
  const set = (key: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV({ ...v, [key]: e.target.value });

  function pickPackage(id: string) {
    const pkg = packages.find((p) => p.id === id);
    setV((cur) => ({
      ...cur,
      packageId: id,
      trainingTitle: pkg && !cur.trainingTitle ? pkg.name : cur.trainingTitle,
      startDate: pkg?.startDate && !cur.startDate ? pkg.startDate : cur.startDate,
    }));
  }

  const firstBulkName = useMemo(() => v.recipients.split(/\r?\n/).find((l) => l.trim())?.split(/\t|;|\|/), [v.recipients]);
  const previewName = mode === "bulk" && !editing ? firstBulkName?.[0]?.trim() : v.recipientName;
  const bulkCount = v.recipients.split(/\r?\n/).filter((l) => l.trim()).length;

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <form action={formAction} className="space-y-6">
        {!editing && (
          <div className="flex rounded-xl bg-white p-1 shadow-sm">
            {([["single", "Satu Penerima", User], ["bulk", "Banyak Penerima", Users]] as const).map(([key, label, Icon]) => (
              <button key={key} type="button" onClick={() => setMode(key)} className={cn("flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition", mode === key ? "bg-navy-900 text-white" : "text-muted hover:text-ink")}>
                <Icon className="size-4" />{label}
              </button>
            ))}
          </div>
        )}

        <fieldset className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <legend className="sr-only">Penerima</legend>
          <h2 className="font-bold">Penerima</h2>
          {mode === "single" || editing ? (
            <>
              <FormField label="Nama Lengkap & Gelar" required error={err("recipientName")}>
                <Input name="recipientName" value={v.recipientName} onChange={set("recipientName")} maxLength={100} required placeholder="Contoh: Dra. Siti Aminah, M.Pd." />
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="NIP (opsional)" error={err("nip")}>
                  <Input name="nip" value={v.nip} onChange={set("nip")} maxLength={30} inputMode="numeric" />
                </FormField>
                <FormField label="Predikat (opsional)" error={err("predicate")}>
                  <Input name="predicate" value={v.predicate} onChange={set("predicate")} maxLength={40} list="predicates" placeholder="Contoh: Sangat Baik" />
                </FormField>
              </div>
            </>
          ) : (
            <FormField label={`Daftar penerima: satu per baris, maks ${MAX_BULK_RECIPIENTS}`} required error={err("recipients")}>
              <Textarea name="recipients" value={v.recipients} onChange={set("recipients")} rows={9} className="font-mono text-xs" placeholder={"Nama ; NIP ; Predikat\nDra. Siti Aminah, M.Pd. ; 197801012005012001 ; Sangat Baik\nBudi Santoso, S.H. ; ; Baik\nAndi Wijaya"} />
              <span className="block text-[11px] text-muted">
                Pisahkan kolom dengan titik koma (;) atau tempel langsung 3 kolom dari Excel. NIP &amp; predikat boleh kosong. {bulkCount > 0 && <strong className="text-ink">{bulkCount} penerima.</strong>}
              </span>
            </FormField>
          )}
          <datalist id="predicates">{certificatePredicates.map((p) => <option key={p} value={p} />)}</datalist>
        </fieldset>

        <fieldset className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-bold">Pelatihan</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Paket Pelatihan (opsional)" error={err("packageId")}>
              <Select name="packageId" value={v.packageId} onChange={(e) => pickPackage(e.target.value)}>
                <option value="">— Tidak dikaitkan —</option>
                {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </FormField>
            <FormField label="Peran" required error={err("role")}>
              <Input name="role" value={v.role} onChange={set("role")} list="roles" maxLength={40} required />
              <datalist id="roles">{certificateRoles.map((r) => <option key={r} value={r} />)}</datalist>
            </FormField>
          </div>
          <FormField label="Judul Pelatihan" required error={err("trainingTitle")}>
            <Input name="trainingTitle" value={v.trainingTitle} onChange={set("trainingTitle")} maxLength={160} required placeholder="Teknik Investigasi, Pemeriksaan, dan Mediasi" />
          </FormField>
          <FormField label="Subjudul (opsional)" error={err("trainingSubtitle")}>
            <Input name="trainingSubtitle" value={v.trainingSubtitle} onChange={set("trainingSubtitle")} maxLength={160} placeholder="dalam Penanganan Pengaduan dan Pelanggaran ASN" />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Penyelenggara" required error={err("organizer")}>
              <Input name="organizer" value={v.organizer} onChange={set("organizer")} maxLength={120} required />
            </FormField>
            <FormField label="Kota / Lokasi" error={err("location")}>
              <Input name="location" value={v.location} onChange={set("location")} maxLength={80} placeholder="Tangerang" />
            </FormField>
            <FormField label="Tanggal Mulai" required error={err("startDate")}>
              <Input type="date" name="startDate" value={v.startDate} onChange={set("startDate")} required />
            </FormField>
            <FormField label="Tanggal Selesai (opsional)" error={err("endDate")}>
              <Input type="date" name="endDate" value={v.endDate} onChange={set("endDate")} min={v.startDate || undefined} />
            </FormField>
          </div>
        </fieldset>

        <fieldset className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-bold">Penanda Tangan</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Nama" required error={err("signerName")}>
              <Input name="signerName" value={v.signerName} onChange={set("signerName")} maxLength={80} required />
            </FormField>
            <FormField label="Jabatan" required error={err("signerTitle")}>
              <Input name="signerTitle" value={v.signerTitle} onChange={set("signerTitle")} maxLength={120} required />
            </FormField>
          </div>
          <MediaUpload name="signatureImage" kind="image" label="Gambar tanda tangan (PNG transparan, opsional)" defaultValue={certificate?.signatureImage} error={err("signatureImage")} onChange={setSignature} />
        </fieldset>

        {!editing && (
          <label className="flex items-center gap-2 rounded-2xl bg-white p-5 text-sm font-medium shadow-sm">
            <input type="checkbox" name="issueNow" className="size-4 accent-blue-500" />
            Langsung terbitkan (beri nomor resmi &amp; aktifkan verifikasi QR)
          </label>
        )}

        <FormAlert state={state} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? "Menyimpan..." : editing ? "Simpan Perubahan" : mode === "bulk" ? `Buat ${bulkCount || ""} Sertifikat` : "Buat Sertifikat"}
          </Button>
          <Button asChild variant="ghost"><Link href={certificate ? `/dashboard/certificates/${certificate.id}` : "/dashboard/certificates"}>Batal</Link></Button>
        </div>
        {editing && certificate?.status === "ISSUED" && (
          <p className="text-xs text-amber-700">Sertifikat ini sudah terbit. Perubahan langsung tampil di halaman verifikasi; nomor sertifikat tidak berubah.</p>
        )}
      </form>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted">Pratinjau langsung</p>
        <div className="overflow-hidden rounded-xl shadow-lg ring-1 ring-slate-200">
          <CertificateView
            qrSvg={PREVIEW_QR}
            data={{
              recipientName: previewName || "Nama Penerima",
              nip: mode === "bulk" && !editing ? firstBulkName?.[1]?.trim() || null : v.nip || null,
              role: v.role || "Peserta",
              predicate: (mode === "bulk" && !editing ? firstBulkName?.[2]?.trim() : v.predicate) || null,
              trainingTitle: v.trainingTitle || "Judul Pelatihan",
              trainingSubtitle: v.trainingSubtitle || null,
              organizer: v.organizer,
              location: v.location || null,
              startDate: toDate(v.startDate) ?? new Date(),
              endDate: toDate(v.endDate),
              signerName: v.signerName,
              signerTitle: v.signerTitle,
              signatureImage: signature || null,
              number: certificate?.number ?? null,
              status: certificate?.status ?? "DRAFT",
            }}
          />
        </div>
        <p className="mt-2 text-[11px] text-muted">QR asli dibuat otomatis setelah disimpan. Nomor resmi diberikan saat diterbitkan.</p>
      </div>
    </div>
  );
}
