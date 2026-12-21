import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { TeacherDirectory } from "@/components/cards/teacher-directory";

export const metadata: Metadata = { title: "Tim Pengajar & Pakar" };

export default function TeachingTeamPage() {
  return (
    <>
      <PageHero breadcrumb="Tim Pengajar" title="Tim" highlight="Pengajar & Pakar" description="Didukung oleh akademisi dan praktisi berpengalaman dari berbagai perguruan tinggi dan institusi terkemuka di Indonesia." />
      <TeacherDirectory />
    </>
  );
}
