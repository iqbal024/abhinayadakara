import { Avatar } from "@/components/ui/avatar";
import type { Person } from "@/config/content";

export function PersonCard({ name, role, bio, photo }: Person) {
  return (
    <article className="group flex h-full flex-col items-center rounded-2xl bg-white p-5 text-center shadow-sm ring-1 ring-slate-100 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <Avatar name={name} src={photo} size="xl" className="mb-4 ring-4 ring-blue-100 transition-transform duration-500 group-hover:scale-105" />
      <h3 className="text-sm font-bold text-ink">{name}</h3>
      <p className="mb-2 text-xs text-muted">{role}</p>
      <p className="text-xs leading-relaxed text-muted">{bio}</p>
    </article>
  );
}
