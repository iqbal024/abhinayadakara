"use client";

import { useEffect } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Buka dialog cetak otomatis; pilih "Simpan sebagai PDF" untuk mengunduh. */
export function PrintButton() {
  useEffect(() => {
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, []);
  return (
    <Button variant="brand" onClick={() => window.print()} className="print:hidden">
      <Printer className="size-4" />Cetak / Simpan PDF
    </Button>
  );
}
