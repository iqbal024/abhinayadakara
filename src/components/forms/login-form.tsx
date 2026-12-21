"use client";

import { useActionState } from "react";
import { LogIn } from "lucide-react";
import { login } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="space-y-5">
      <FormField label="Email" error={state.errors?.email?.[0]}>
        <Input name="email" type="email" autoComplete="email" placeholder="admin@abhinayadakara.org" required />
      </FormField>
      <FormField label="Password" error={state.errors?.password?.[0]}>
        <Input name="password" type="password" autoComplete="current-password" placeholder="••••••••" required />
      </FormField>
      <FormAlert state={state} />
      <Button type="submit" full size="lg" disabled={pending}>
        <LogIn className="size-4" />{pending ? "Memproses..." : "Masuk"}
      </Button>
    </form>
  );
}
