import { cn } from "@/lib/utils";
import type { FormState } from "@/types/action";

export function FormAlert({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p role="status" className={cn("rounded-lg px-4 py-3 text-sm", state.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700")}>
      {state.message}
    </p>
  );
}
