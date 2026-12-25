"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

/** A4 landscape tanpa margin; satu sertifikat per halaman. */
export function CertificatePrintStyles() {
  return (
    <style>{`
      @page { size: A4 landscape; margin: 0; }
      @media print {
        html, body { background: #fff !important; }
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .certificate-page { width: 297mm; height: 210mm; break-after: page; page-break-after: always; overflow: hidden; }
        .certificate-page:last-child { break-after: auto; page-break-after: auto; }
        .certificate-page .certificate-sheet { width: 297mm; height: 210mm; }
      }
    `}</style>
  );
}

export function PrintToolbar({ count, drafts = 0 }: { count: number; drafts?: number }) {
  return (
    <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm print:hidden">
      <div className="text-sm">
        <p className="font-semibold">{count} sertifikat siap dicetak</p>
        <p className="text-xs text-muted">Pilih tujuan “Simpan sebagai PDF”, ukuran A4 landscape, margin “Tidak ada”, dan aktifkan “Grafis latar”.</p>
        {drafts > 0 && <p className="mt-1 text-xs font-semibold text-amber-700">{drafts} belum terbit: tercetak dengan tanda DRAF/DICABUT.</p>}
      </div>
      <Button variant="brand" onClick={() => window.print()}><Printer className="size-4" />Cetak / Simpan PDF</Button>
    </div>
  );
}
