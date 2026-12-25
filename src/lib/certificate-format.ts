/** Helper format sertifikat yang aman dipakai di server maupun client. */

/** Bagian tanggal mengikuti zona Asia/Jakarta. */
export function jakartaParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jakarta", year: "numeric", month: "numeric" }).formatToParts(date);
  return {
    year: Number(parts.find((p) => p.type === "year")!.value),
    month: Number(parts.find((p) => p.type === "month")!.value),
  };
}

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", ...opts });

/** "7–9 Desember 2026", "30 November – 2 Desember 2026", atau "7 Desember 2026". */
export function formatDateRange(start: Date, end?: Date | null) {
  const full = fmt({ day: "numeric", month: "long", year: "numeric" });
  if (!end || full.format(start) === full.format(end)) return full.format(start);
  const s = jakartaParts(start);
  const e = jakartaParts(end);
  const day = fmt({ day: "numeric" });
  if (s.year === e.year && s.month === e.month) return `${day.format(start)}–${full.format(end)}`;
  if (s.year === e.year) return `${fmt({ day: "numeric", month: "long" }).format(start)} – ${full.format(end)}`;
  return `${full.format(start)} – ${full.format(end)}`;
}

/** Sembunyikan sebagian NIP di halaman publik. */
export function maskNip(nip: string | null) {
  if (!nip) return null;
  const clean = nip.replace(/\s+/g, "");
  if (clean.length <= 6) return "•".repeat(clean.length);
  return `${clean.slice(0, 4)}${"•".repeat(clean.length - 7)}${clean.slice(-3)}`;
}

