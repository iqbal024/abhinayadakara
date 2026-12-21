export const MB = 1024 * 1024;

export type MediaKind = "image" | "video";

/** Batas dan tipe file upload. Dipakai bersama oleh client (validasi awal) dan server (validasi sebenarnya). */
export const uploadRules: Record<MediaKind, { maxBytes: number; mimeTypes: string[]; label: string }> = {
  image: { maxBytes: 2 * MB, mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"], label: "JPG, PNG, WebP, GIF" },
  video: { maxBytes: 10 * MB, mimeTypes: ["video/mp4", "video/webm"], label: "MP4, WebM" },
};

export function validateUpload(kind: MediaKind, file: { type: string; size: number }): string | null {
  const rule = uploadRules[kind];
  if (!rule.mimeTypes.includes(file.type)) return `Format tidak didukung. Gunakan ${rule.label}.`;
  if (file.size > rule.maxBytes) return `Ukuran file maksimal ${rule.maxBytes / MB} MB.`;
  return null;
}
