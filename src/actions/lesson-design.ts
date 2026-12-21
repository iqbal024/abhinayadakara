"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { RESULT_STAGE } from "@/config/lesson-design";
import { AiError, generateText, type ChatTurn } from "@/lib/ai";
import {
  TUTOR_OPENING_INSTRUCTION,
  buildParticipantContext,
  extractJson,
  normalizeAnswers,
  normalizeCanvas,
  planSchema,
  planSystemPrompt,
  progressSchema,
  tutorSystemPrompt,
  type LessonPlan,
} from "@/lib/lesson-design";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export type TutorChatMessage = { id: string; role: "USER" | "ASSISTANT"; content: string; createdAt: string };
type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

const MAX_MESSAGE_LENGTH = 2000;
/** Batas jumlah pesan per peserta agar biaya AI terkendali. */
const MAX_MESSAGES = 80;
/** Jumlah pesan terakhir yang dikirim ke AI sebagai riwayat. */
const HISTORY_WINDOW = 30;

async function getDesign(userId: string) {
  return prisma.lessonDesign.upsert({ where: { userId }, update: {}, create: { userId } });
}

function toClient(m: { id: string; role: "USER" | "ASSISTANT"; content: string; createdAt: Date }): TutorChatMessage {
  return { id: m.id, role: m.role, content: m.content, createdAt: m.createdAt.toISOString() };
}

function aiErrorMessage(e: unknown) {
  if (e instanceof AiError) return e.message;
  console.error("[lesson-design]", e);
  return "Terjadi kesalahan. Coba lagi.";
}

/** Riwayat untuk AI: instruksi pembuka (user) lalu percakapan yang selalu dimulai pesan AI. */
function toAiHistory(history: { role: "USER" | "ASSISTANT"; content: string }[]): ChatTurn[] {
  let recent = history.slice(-HISTORY_WINDOW);
  while (recent.length && recent[0].role !== "ASSISTANT") recent = recent.slice(1);
  return [
    { role: "user", content: TUTOR_OPENING_INSTRUCTION },
    ...recent.map((m) => ({ role: m.role === "USER" ? ("user" as const) : ("assistant" as const), content: m.content })),
  ];
}

// ---------- Progres & jawaban ----------

export async function saveLessonProgress(input: { stage: number; questionIndex: number; canvas: unknown; answers: unknown }): Promise<Result> {
  const user = await requireUser();
  const parsed = progressSchema.safeParse({ stage: input.stage, questionIndex: input.questionIndex });
  if (!parsed.success) return { ok: false, error: "Data progres tidak valid." };

  const canvas = normalizeCanvas(input.canvas);
  const answers = normalizeAnswers(input.answers);
  await prisma.lessonDesign.upsert({
    where: { userId: user.id },
    update: { ...parsed.data, canvas, answers },
    create: { userId: user.id, ...parsed.data, canvas, answers },
  });
  return { ok: true };
}

// ---------- AI Tutor ----------

/** Buat sapaan pembuka AI jika percakapan masih kosong. */
export async function startTutorSession(): Promise<Result<{ messages: TutorChatMessage[] }>> {
  const user = await requireUser();
  const design = await getDesign(user.id);
  const existing = await prisma.tutorMessage.findMany({ where: { lessonDesignId: design.id }, orderBy: { createdAt: "asc" } });
  if (existing.length) return { ok: true, messages: existing.map(toClient) };

  try {
    const context = buildParticipantContext(normalizeCanvas(design.canvas), normalizeAnswers(design.answers));
    const reply = await generateText({ system: tutorSystemPrompt(context), messages: toAiHistory([]), maxTokens: 1000 });
    const msg = await prisma.tutorMessage.create({ data: { lessonDesignId: design.id, role: "ASSISTANT", content: reply } });
    return { ok: true, messages: [toClient(msg)] };
  } catch (e) {
    return { ok: false, error: aiErrorMessage(e) };
  }
}

export async function sendTutorMessage(text: string): Promise<Result<{ messages: TutorChatMessage[] }>> {
  const user = await requireUser();
  const content = String(text ?? "").trim();
  if (!content) return { ok: false, error: "Pesan tidak boleh kosong." };
  if (content.length > MAX_MESSAGE_LENGTH) return { ok: false, error: `Pesan maksimal ${MAX_MESSAGE_LENGTH} karakter.` };

  const design = await getDesign(user.id);
  const history = await prisma.tutorMessage.findMany({ where: { lessonDesignId: design.id }, orderBy: { createdAt: "asc" } });
  if (history.length >= MAX_MESSAGES) {
    return { ok: false, error: "Batas diskusi tercapai. Silakan susun dokumen rencana atau mulai ulang diskusi." };
  }

  try {
    const context = buildParticipantContext(normalizeCanvas(design.canvas), normalizeAnswers(design.answers));
    const reply = await generateText({
      system: tutorSystemPrompt(context),
      messages: [...toAiHistory(history), { role: "user", content }],
      maxTokens: 1000,
    });
    // Simpan pesan peserta + balasan AI bersamaan agar riwayat selalu berselang-seling.
    const [mine, ai] = await prisma.$transaction([
      prisma.tutorMessage.create({ data: { lessonDesignId: design.id, role: "USER", content } }),
      prisma.tutorMessage.create({ data: { lessonDesignId: design.id, role: "ASSISTANT", content: reply, createdAt: new Date(Date.now() + 1) } }),
    ]);
    return { ok: true, messages: [...history.map(toClient), toClient(mine), toClient(ai)] };
  } catch (e) {
    return { ok: false, error: aiErrorMessage(e) };
  }
}

export async function resetTutorSession(): Promise<Result> {
  const user = await requireUser();
  const design = await getDesign(user.id);
  await prisma.tutorMessage.deleteMany({ where: { lessonDesignId: design.id } });
  return { ok: true };
}

// ---------- Dokumen rencana ----------

export async function generateLessonPlan(): Promise<Result<{ plan: LessonPlan }>> {
  const user = await requireUser();
  const design = await getDesign(user.id);
  const history = await prisma.tutorMessage.findMany({ where: { lessonDesignId: design.id }, orderBy: { createdAt: "asc" } });
  if (!history.some((m) => m.role === "USER")) {
    return { ok: false, error: "Diskusikan rencana Anda dengan AI Tutor terlebih dahulu." };
  }

  const context = buildParticipantContext(normalizeCanvas(design.canvas), normalizeAnswers(design.answers));
  const transcript = history.map((m) => `${m.role === "USER" ? "PESERTA" : "AI TUTOR"}: ${m.content}`).join("\n\n");

  try {
    const raw = await generateText({
      system: planSystemPrompt(context),
      messages: [{ role: "user", content: `RIWAYAT DISKUSI\n${transcript}\n\nSusun dokumen JSON sekarang.` }],
      maxTokens: 4000,
    });
    const parsed = planSchema.safeParse(extractJson(raw));
    if (!parsed.success) return { ok: false, error: "Format dokumen dari AI tidak sesuai. Coba susun ulang." };

    await prisma.lessonDesign.update({
      where: { id: design.id },
      data: { plan: parsed.data as Prisma.InputJsonValue, planUpdatedAt: new Date(), stage: RESULT_STAGE },
    });
    revalidatePath("/dashboard/lesson-design");
    return { ok: true, plan: parsed.data };
  } catch (e) {
    if (e instanceof SyntaxError || (e instanceof Error && e.message === "JSON tidak ditemukan")) {
      return { ok: false, error: "AI tidak mengembalikan dokumen yang valid. Coba susun ulang." };
    }
    return { ok: false, error: aiErrorMessage(e) };
  }
}

export async function saveLessonPlan(plan: unknown): Promise<Result<{ plan: LessonPlan }>> {
  const user = await requireUser();
  const parsed = planSchema.safeParse(plan);
  if (!parsed.success) return { ok: false, error: "Isi dokumen tidak valid." };

  await prisma.lessonDesign.update({
    where: { userId: user.id },
    data: { plan: parsed.data as Prisma.InputJsonValue, planUpdatedAt: new Date() },
  });
  revalidatePath("/dashboard/lesson-design");
  return { ok: true, plan: parsed.data };
}

export async function completeLessonDesign(): Promise<Result> {
  const user = await requireUser();
  const design = await getDesign(user.id);
  if (!design.plan) return { ok: false, error: "Susun dan simpan dokumen rencana terlebih dahulu." };

  await prisma.lessonDesign.update({
    where: { id: design.id },
    data: { status: "COMPLETED", completedAt: design.completedAt ?? new Date(), stage: RESULT_STAGE },
  });
  revalidatePath("/dashboard/lesson-design");
  revalidatePath("/dashboard");
  return { ok: true };
}
