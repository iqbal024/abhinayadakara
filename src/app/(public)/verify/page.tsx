import type { Metadata } from "next";
import { KeyRound, ScanLine, ShieldCheck } from "lucide-react";
import { QrScanner } from "@/components/certificates/qr-scanner";
import { VerifyLookupForm } from "@/components/certificates/verify-lookup-form";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";

export const metadata: Metadata = {
  title: "Verifikasi Sertifikat",
  description: "Periksa keaslian sertifikat pelatihan Yayasan Abhinaya Dakara Indonesia dengan memindai QR code atau memasukkan nomor sertifikat.",
};

export default function VerifyPage() {
  return (
    <>
      <PageHero breadcrumb="Verifikasi Sertifikat" title="Verifikasi" highlight="Sertifikat" description="Pastikan sertifikat pelatihan benar diterbitkan oleh Yayasan Abhinaya Dakara Indonesia." />
      <Section tone="surface">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
            <h2 className="mb-1 flex items-center gap-2 text-lg font-bold"><ScanLine className="size-5 text-brand" />Pindai QR Code</h2>
            <p className="mb-5 text-sm text-muted">Pindai QR di kiri bawah sertifikat dengan kamera, atau unggah fotonya.</p>
            <QrScanner />
          </div>
          <div className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
              <h2 className="mb-1 flex items-center gap-2 text-lg font-bold"><KeyRound className="size-5 text-purple-500" />Verifikasi Manual</h2>
              <p className="mb-5 text-sm text-muted">Masukkan nomor sertifikat dan nama penerima persis seperti tertulis.</p>
              <VerifyLookupForm />
            </div>
            <div className="flex gap-4 rounded-3xl bg-navy-900 p-6 text-white">
              <ShieldCheck className="size-8 shrink-0 text-emerald-400" />
              <div className="text-sm text-slate-300">
                <p className="mb-1 font-bold text-white">Sertifikat sah</p>
                Sertifikat dinyatakan sah apabila nama beserta nomor sertifikat terdaftar di website resmi ini dan berstatus <strong className="text-emerald-400">Terverifikasi</strong>.
              </div>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
