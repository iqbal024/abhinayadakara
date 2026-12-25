import { Badge } from "@/components/ui/badge";

const map = {
  DRAFT: { tone: "slate", label: "Draf" },
  ISSUED: { tone: "green", label: "Terbit" },
  REVOKED: { tone: "amber", label: "Dicabut" },
} as const;

export function StatusBadge({ status }: { status: keyof typeof map }) {
  const s = map[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}
