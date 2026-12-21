import { Construction } from "lucide-react";

export function ComingSoon({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-20 text-center">
      <Construction className="mb-3 size-8 text-slate-300" />
      <p className="text-sm font-semibold text-ink">{label} segera hadir</p>
      <p className="mt-1 text-xs text-muted">Konten sedang kami siapkan.</p>
    </div>
  );
}
