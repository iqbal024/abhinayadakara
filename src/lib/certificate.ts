import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { certificateDefaults } from "@/config/certificate";
import { jakartaParts } from "@/lib/certificate-format";

export { formatDateRange, maskNip } from "@/lib/certificate-format";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // tanpa 0/O/1/I agar mudah dibaca

/** Token verifikasi acak (12 karakter, ~60 bit), tidak bisa ditebak berurutan. */
export function generateCertificateCode() {
  const bytes = randomBytes(12);
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}


export function formatCertificateNumber(seq: number, date: Date) {
  const { year, month } = jakartaParts(date);
  return `${String(seq).padStart(4, "0")}/${certificateDefaults.numberCode}/${ROMAN[month - 1]}/${year}`;
}

export function certificateYearSuffix(date: Date) {
  return `/${jakartaParts(date).year}`;
}

export function parseCertificateSeq(number: string) {
  const n = Number.parseInt(number.split("/")[0] ?? "", 10);
  return Number.isFinite(n) ? n : 0;
}

/** Normalisasi nama untuk pencocokan verifikasi manual. */
export function normalizeName(name: string) {
  return name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * URL dasar situs untuk QR: NEXT_PUBLIC_SITE_URL, atau host dari request.
 * Jika env masih "localhost" tetapi situs diakses dari domain lain, domain request yang dipakai
 * agar QR tidak mengarah ke localhost.
 */
export async function getSiteUrl() {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const isLocal = (v: string) => /localhost|127\.0\.0\.1/.test(v);
  if (env && !(isLocal(env) && host && !isLocal(host))) return env;
  const finalHost = host ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (isLocal(finalHost) ? "http" : "https");
  return `${proto}://${finalHost}`;
}

export async function getVerifyUrl(code: string) {
  return `${await getSiteUrl()}/verify/${code}`;
}

/** QR code SVG (string) untuk URL verifikasi. */
export function qrSvg(url: string) {
  return QRCode.toString(url, { type: "svg", errorCorrectionLevel: "M", margin: 0, color: { dark: "#0a1128", light: "#ffffff" } });
}
