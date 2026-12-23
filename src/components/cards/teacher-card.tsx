import { GraduationCap, Landmark } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { Teacher, TeacherCategory } from "@/config/content";

const categoryTone = { Akademisi: "blue", Praktisi: "green", Peneliti: "purple" } as const satisfies Record<TeacherCategory, "blue" | "green" | "purple">;

export function TeacherCard({ name, field, category, institution, education, highlight, icon: Icon, bio, tags }: Teacher) {
  return (
    <article className="relative h-full overflow-hidden rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <span className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-blue-500 to-amber-500" />
      <div className="flex items-start gap-4">
        <Avatar name={name} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-bold text-ink">{name}</h3>
            <Badge tone={categoryTone[category]}>{category}</Badge>
          </div>
          <p className="text-xs font-medium text-brand">{field}</p>
        </div>
      </div>
      <ul className="mt-4 space-y-2 text-xs text-slate-600">
        <li className="flex items-center gap-2"><Landmark className="size-3.5 text-brand" />{institution}</li>
        <li className="flex items-center gap-2"><GraduationCap className="size-3.5 text-brand" />{education}</li>
        <li className="flex items-center gap-2"><Icon className="size-3.5 text-brand" />{highlight}</li>
      </ul>
      <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-muted">{bio}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {tags.map((tag) => <Badge key={tag} tone="slate" className="font-medium">{tag}</Badge>)}
      </div>
    </article>
  );
}
