"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { sendMessage } from "@/actions/message";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input, Textarea } from "@/components/ui/input";
import { FormAlert } from "@/components/ui/form-alert";

export function ContactForm({ defaultSubject }: { defaultSubject?: string }) {
  const [state, action, pending] = useActionState(sendMessage, {});
  const err = (key: string) => state.errors?.[key]?.[0];

  return (
    <form action={action} className="space-y-5 rounded-2xl bg-surface p-8">
      <div>
        <h3 className="text-lg font-bold">Kirim Pesan</h3>
        <p className="text-xs text-muted">Isi formulir di bawah ini, kami akan merespon secepatnya.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Nama Lengkap" required error={err("name")}>
          <Input name="name" placeholder="Nama lengkap Anda" required />
        </FormField>
        <FormField label="Email" required error={err("email")}>
          <Input name="email" type="email" placeholder="email@anda.com" required />
        </FormField>
      </div>
      <FormField label="Subjek" required error={err("subject")}>
        <Input name="subject" placeholder="Judul pesan Anda" defaultValue={defaultSubject} required />
      </FormField>
      <FormField label="Pesan" required error={err("body")}>
        <Textarea name="body" rows={5} placeholder="Tulis pesan Anda di sini..." required />
      </FormField>
      <FormAlert state={state} />
      <Button type="submit" full size="lg" disabled={pending}>
        {pending ? "Mengirim..." : <>Kirim Pesan <Send className="size-4" /></>}
      </Button>
    </form>
  );
}
