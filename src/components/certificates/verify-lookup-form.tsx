"use client";

import { useActionState } from "react";
import { Search } from "lucide-react";
import { verifyCertificateLookup } from "@/actions/certificate";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

export function VerifyLookupForm() {
  const [state, formAction, pending] = useActionState(verifyCertificateLookup, {});
  const err = (k: string) => state.errors?.[k]?.[0];
  return (
    <form action={formAction} className="space-y-4">
      <FormField label="Nomor Sertifikat" required error={err("number")}>
        <Input name="number" required placeholder="Contoh: 0001/ADI-SERT/XII/2026" className="font-mono" autoComplete="off" />
      </FormField>
      <FormField label="Nama Penerima (sesuai sertifikat)" required error={err("name")}>
        <Input name="name" required placeholder="Nama lengkap" autoComplete="off" />
      </FormField>
      <FormAlert state={state} />
      <Button type="submit" full disabled={pending}><Search className="size-4" />{pending ? "Memeriksa..." : "Periksa Sertifikat"}</Button>
    </form>
  );
}
