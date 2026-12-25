/** Helper tampilan paket pelatihan (dipakai beranda, halaman pelatihan, dan detail). */

export const longDate = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(d);

export const shortDate = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(d);

export function discountPercent(price: number | null, original: number | null) {
  if (price === null || original === null || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

export function averageRating(reviews: { rating: number }[]) {
  return reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;
}

export const packageHref = (id: string) => `/training/${id}`;

/** Batas pendaftaran disimpan sebagai 00:00 WIB; dianggap lewat setelah hari itu berakhir. */
export function isDeadlinePassed(deadline: Date | null) {
  return deadline ? deadline.getTime() + 24 * 60 * 60 * 1000 < Date.now() : false;
}
