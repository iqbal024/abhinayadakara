import type { Metadata } from "next";
import { LessonWorkspace } from "@/components/lesson-design/lesson-workspace";
import { loadLessonDesign } from "@/lib/lesson-design-data";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Pelatihan CT" };

export default async function LessonDesignPage() {
  const user = await requireUser();
  const data = await loadLessonDesign(user.id);
  return <LessonWorkspace initial={{ ...data, userName: user.name ?? user.email ?? "Peserta" }} />;
}
