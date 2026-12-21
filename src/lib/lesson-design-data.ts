import { isAiConfigured } from "@/lib/ai";
import { normalizeAnswers, normalizeCanvas, planSchema } from "@/lib/lesson-design";
import { prisma } from "@/lib/prisma";

/** Muat (atau buat) Canvas milik peserta beserta riwayat AI Tutor. */
export async function loadLessonDesign(userId: string) {
  const design = await prisma.lessonDesign.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  const plan = design.plan ? planSchema.safeParse(design.plan) : null;
  return {
    stage: design.stage,
    questionIndex: design.questionIndex,
    canvas: normalizeCanvas(design.canvas),
    answers: normalizeAnswers(design.answers),
    messages: design.messages.map((m) => ({ id: m.id, role: m.role, content: m.content, createdAt: m.createdAt.toISOString() })),
    plan: plan?.success ? plan.data : null,
    planUpdatedAt: design.planUpdatedAt?.toISOString() ?? null,
    completed: design.status === "COMPLETED",
    completedAt: design.completedAt?.toISOString() ?? null,
    aiConfigured: isAiConfigured(),
  };
}
