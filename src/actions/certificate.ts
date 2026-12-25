"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { MAX_BULK_RECIPIENTS } from "@/config/certificate";
import {
  certificateYearSuffix,
  formatCertificateNumber,
  generateCertificateCode,
  normalizeName,
  parseCertificateSeq,
} from "@/lib/certificate";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { certificateRecipientSchema, certificateTrainingSchema, verifyLookupSchema } from "@/lib/validations";
import type { FormState } from "@/types/action";

type Result = { ok: true; message?: string } | { ok: false; error: string };

// ---------- Helper ----------

function readTraining(formData: FormData) {
  return certificateTrainingSchema.safeParse({
    packageId: formData.get("packageId") ?? "",
    role: formData.get("role") ?? "",
    trainingTitle: formData.get("trainingTitle") ?? "",
    trainingSubtitle: formData.get("trainingSubtitle") ?? "",
    organizer: formData.get("organizer") ?? "",
    location: formData.get("location") ?? "",
    startDate: formData.get("startDate") ?? "",
    endDate: formData.get("endDate") ?? "",
    signerName: formData.get("signerName") ?? "",
    signerTitle: formData.get("signerTitle") ?? "",
    signatureImage: formData.get("signatureImage") ?? "",
  });
}

type TrainingInput = NonNullable<ReturnType<typeof readTraining>["data"]>;

async function trainingData(d: TrainingInput) {
  const pkg = d.packageId ? await prisma.trainingPackage.findUnique({ where: { id: d.packageId }, select: { id: true } }) : null;
  const startDate = new Date(`${d.startDate}T00:00:00+07:00`);
  const endDate = d.endDate ? new Date(`${d.endDate}T00:00:00+07:00`) : null;
  return {
    packageId: pkg?.id ?? null,
    role: d.role,
    trainingTitle: d.trainingTitle,
    trainingSubtitle: d.trainingSubtitle || null,
    organizer: d.organizer,
    location: d.location || null,
    startDate,
    endDate: endDate && endDate > startDate ? endDate : null,
    signerName: d.signerName,
    signerTitle: d.signerTitle,
    signatureImage: d.signatureImage || null,
  };
}

function recipientData(d: { recipientName: string; nip: string; predicate: string }) {
  return { recipientName: d.recipientName, nip: d.nip || null, predicate: d.predicate || null };
}

function revalidateCertificates(code?: string) {
  revalidatePath("/dashboard/certificates", "layout");
  if (code) revalidatePath(`/verify/${code}`);
}

/** Buat token unik (sangat jarang bentrok, tapi tetap dicek). */
async function uniqueCode() {
  for (let i = 0; i < 5; i++) {
    const code = generateCertificateCode();
    if (!(await prisma.certificate.findUnique({ where: { code }, select: { id: true } }))) return code;
  }
  throw new Error("Gagal membuat kode sertifikat.");
}

/**
 * Terbitkan satu sertifikat: beri nomor urut tahunan + tanggal terbit.
 * Nomor dibuat ulang jika bentrok (dua admin menerbitkan bersamaan).
 */
async function issueOne(id: string) {
  const cert = await prisma.certificate.findUnique({ where: { id } });
  if (!cert) return { ok: false as const, error: "Sertifikat tidak ditemukan." };
  if (cert.status === "ISSUED") return { ok: true as const, code: cert.code };

  // Sertifikat yang pernah dicabut lalu diterbitkan ulang memakai nomor lamanya.
  if (cert.number) {
    await prisma.certificate.update({ where: { id }, data: { status: "ISSUED", revokedAt: null, revokedReason: null, issuedAt: cert.issuedAt ?? new Date() } });
    return { ok: true as const, code: cert.code };
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const now = new Date();
    const last = await prisma.certificate.findFirst({
      where: { number: { endsWith: certificateYearSuffix(now) } },
      orderBy: { number: "desc" },
      select: { number: true },
    });
    // Urutan string aman karena bagian depan selalu 4 digit; ambil maksimum dari angka depan.
    const seq = (last?.number ? parseCertificateSeq(last.number) : 0) + 1 + attempt;
    try {
      await prisma.certificate.update({
        where: { id, status: { not: "ISSUED" } },
        data: { status: "ISSUED", number: formatCertificateNumber(seq, now), issuedAt: now, revokedAt: null, revokedReason: null },
      });
      return { ok: true as const, code: cert.code };
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") continue;
      throw e;
    }
  }
  return { ok: false as const, error: "Gagal membuat nomor sertifikat. Coba lagi." };
}

// ---------- Buat / ubah ----------

export async function createCertificate(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const training = readTraining(formData);
  const recipient = certificateRecipientSchema.safeParse({
    recipientName: formData.get("recipientName") ?? "",
    nip: formData.get("nip") ?? "",
    predicate: formData.get("predicate") ?? "",
  });
  if (!training.success || !recipient.success) {
    return { ok: false, errors: { ...training.error?.flatten().fieldErrors, ...recipient.error?.flatten().fieldErrors } };
  }

  const cert = await prisma.certificate.create({
    data: { ...(await trainingData(training.data)), ...recipientData(recipient.data), code: await uniqueCode(), createdById: user.id },
  });
  if (formData.get("issueNow") === "on") {
    const res = await issueOne(cert.id);
    if (!res.ok) return { ok: false, message: res.error };
  }
  revalidateCertificates();
  redirect(`/dashboard/certificates/${cert.id}`);
}

/**
 * Format baris penerima (satu per baris): Nama ; NIP ; Predikat
 * Pemisah boleh titik koma, tab (tempel dari Excel), atau "|". NIP & predikat opsional.
 */
function parseRecipientLines(raw: string) {
  const rows: { recipientName: string; nip: string; predicate: string }[] = [];
  const errors: string[] = [];
  raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((line, i) => {
      const [name = "", nip = "", predicate = ""] = line.split(/\t|;|\|/).map((c) => c.trim());
      const parsed = certificateRecipientSchema.safeParse({ recipientName: name, nip, predicate });
      if (parsed.success) rows.push(parsed.data);
      else errors.push(`Baris ${i + 1}: ${parsed.error.issues[0]?.message}`);
    });
  return { rows, errors };
}

export async function createCertificatesBulk(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const training = readTraining(formData);
  if (!training.success) return { ok: false, errors: training.error.flatten().fieldErrors };

  const { rows, errors } = parseRecipientLines(String(formData.get("recipients") ?? ""));
  if (errors.length) return { ok: false, errors: { recipients: [errors.slice(0, 5).join(" · ")] } };
  if (rows.length === 0) return { ok: false, errors: { recipients: ["Isi minimal satu penerima."] } };
  if (rows.length > MAX_BULK_RECIPIENTS) return { ok: false, errors: { recipients: [`Maksimal ${MAX_BULK_RECIPIENTS} penerima sekali buat.`] } };

  const base = await trainingData(training.data);
  const data = [];
  const codes = new Set<string>();
  for (const r of rows) {
    let code = generateCertificateCode();
    while (codes.has(code)) code = generateCertificateCode();
    codes.add(code);
    data.push({ ...base, ...recipientData(r), code, createdById: user.id });
  }
  await prisma.certificate.createMany({ data });

  if (formData.get("issueNow") === "on") {
    const created = await prisma.certificate.findMany({ where: { code: { in: [...codes] } }, orderBy: { recipientName: "asc" }, select: { id: true } });
    for (const c of created) await issueOne(c.id);
  }
  revalidateCertificates();
  redirect(`/dashboard/certificates?q=${encodeURIComponent(base.trainingTitle)}`);
}

export async function updateCertificate(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const existing = await prisma.certificate.findUnique({ where: { id }, select: { code: true } });
  if (!existing) return { ok: false, message: "Sertifikat tidak ditemukan." };

  const training = readTraining(formData);
  const recipient = certificateRecipientSchema.safeParse({
    recipientName: formData.get("recipientName") ?? "",
    nip: formData.get("nip") ?? "",
    predicate: formData.get("predicate") ?? "",
  });
  if (!training.success || !recipient.success) {
    return { ok: false, errors: { ...training.error?.flatten().fieldErrors, ...recipient.error?.flatten().fieldErrors } };
  }

  await prisma.certificate.update({ where: { id }, data: { ...(await trainingData(training.data)), ...recipientData(recipient.data) } });
  revalidateCertificates(existing.code);
  redirect(`/dashboard/certificates/${id}`);
}

// ---------- Status ----------

export async function issueCertificates(ids: string[]): Promise<Result> {
  await requireUser();
  const unique = [...new Set(ids)].slice(0, MAX_BULK_RECIPIENTS);
  let issued = 0;
  for (const id of unique) {
    const res = await issueOne(id);
    if (!res.ok) return { ok: false, error: res.error };
    issued++;
  }
  revalidateCertificates();
  return { ok: true, message: `${issued} sertifikat diterbitkan.` };
}

export async function revokeCertificate(id: string, reason: string): Promise<Result> {
  await requireUser();
  const cert = await prisma.certificate.findUnique({ where: { id }, select: { status: true, code: true } });
  if (!cert) return { ok: false, error: "Sertifikat tidak ditemukan." };
  if (cert.status !== "ISSUED") return { ok: false, error: "Hanya sertifikat terbit yang dapat dicabut." };

  await prisma.certificate.update({
    where: { id },
    data: { status: "REVOKED", revokedAt: new Date(), revokedReason: reason.trim().slice(0, 300) || null },
  });
  revalidateCertificates(cert.code);
  return { ok: true, message: "Sertifikat dicabut." };
}

export async function deleteCertificates(ids: string[]): Promise<Result> {
  await requireUser();
  // Sertifikat terbit tidak boleh dihapus agar QR yang sudah beredar tetap bisa dicek: cabut dulu.
  const { count } = await prisma.certificate.deleteMany({ where: { id: { in: ids }, status: { not: "ISSUED" } } });
  revalidateCertificates();
  if (count < ids.length) return { ok: true, message: `${count} dihapus. Sertifikat berstatus terbit dilewati (cabut dulu).` };
  return { ok: true, message: `${count} sertifikat dihapus.` };
}

// ---------- Verifikasi publik (manual: nomor + nama) ----------

export async function verifyCertificateLookup(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = verifyLookupSchema.safeParse({ number: formData.get("number") ?? "", name: formData.get("name") ?? "" });
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const number = parsed.data.number.replace(/\s+/g, "").toUpperCase();
  const cert = await prisma.certificate.findUnique({ where: { number }, select: { code: true, recipientName: true, status: true } });
  // Pesan sama untuk "tidak ada" dan "nama tidak cocok" agar data tidak bisa ditebak.
  if (!cert || cert.status === "DRAFT" || normalizeName(cert.recipientName) !== normalizeName(parsed.data.name)) {
    return { ok: false, message: "Sertifikat dengan nomor dan nama tersebut tidak terdaftar. Periksa kembali penulisan nomor dan nama lengkap." };
  }
  redirect(`/verify/${cert.code}`);
}
