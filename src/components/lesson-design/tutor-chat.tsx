"use client";

import { Fragment, useEffect, useRef, useState, useTransition } from "react";
import { Bot, FileText, RotateCcw, SendHorizontal } from "lucide-react";
import { resetTutorSession, sendTutorMessage, startTutorSession, type TutorChatMessage } from "@/actions/lesson-design";
import { Button } from "@/components/ui/button";
import { cn, getInitials } from "@/lib/utils";

export function RobotAvatar({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-purple-500 text-white shadow-sm", size === "sm" ? "size-8" : "size-10")}>
      <Bot className={size === "sm" ? "size-4" : "size-5"} />
    </span>
  );
}

/** Format ringan: **tebal**, *miring*, dan baris baru. Tidak merender HTML dari AI. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, j) =>
            part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
              <strong key={j}>{part.slice(2, -2)}</strong>
            ) : part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
              <em key={j}>{part.slice(1, -1)}</em>
            ) : (
              <Fragment key={j}>{part}</Fragment>
            ),
          )}
        </Fragment>
      ))}
    </>
  );
}

type Props = {
  userName: string;
  initialMessages: TutorChatMessage[];
  /** Simpan jawaban terbaru dulu agar konteks AI selalu terkini. */
  beforeSend: () => Promise<void>;
  onGeneratePlan: () => void;
  generating: boolean;
  className?: string;
};

export function TutorChat({ userName, initialMessages, beforeSend, onGeneratePlan, generating, className }: Props) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [pendingText, setPendingText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  // Sapaan pembuka AI saat panel pertama kali dibuka.
  useEffect(() => {
    if (started.current || initialMessages.length) return;
    started.current = true;
    startTransition(async () => {
      await beforeSend();
      const res = await startTutorSession();
      if (res.ok) setMessages(res.messages);
      else setError(res.error);
    });
  }, [initialMessages.length, beforeSend]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pendingText, pending]);

  function send(text: string) {
    const content = text.trim();
    if (!content || pending) return;
    setError(null);
    setPendingText(content);
    setDraft("");
    startTransition(async () => {
      await beforeSend();
      const res = messages.length ? await sendTutorMessage(content) : await startTutorSession();
      setPendingText(null);
      if (res.ok) setMessages(res.messages);
      else {
        setError(res.error);
        setDraft(content); // kembalikan teks agar tidak hilang
      }
    });
  }

  function retryStart() {
    setError(null);
    startTransition(async () => {
      await beforeSend();
      const res = await startTutorSession();
      if (res.ok) setMessages(res.messages);
      else setError(res.error);
    });
  }

  function reset() {
    if (!confirm("Mulai ulang diskusi? Seluruh riwayat percakapan dengan AI Tutor akan dihapus.")) return;
    startTransition(async () => {
      await resetTutorSession();
      setMessages([]);
      await beforeSend();
      const res = await startTutorSession();
      if (res.ok) setMessages(res.messages);
      else setError(res.error);
    });
  }

  const hasUserReply = messages.some((m) => m.role === "USER");

  return (
    <section className={cn("flex min-h-[32rem] flex-col overflow-hidden rounded-2xl bg-white shadow-sm", className)}>
      <header className="flex items-center gap-3 bg-navy-900 px-5 py-4 text-white">
        <RobotAvatar />
        <div className="flex-1">
          <p className="text-sm font-bold">AI Tutor</p>
          <p className="flex items-center gap-1.5 text-[11px] text-slate-300">
            <span className={cn("size-1.5 rounded-full", pending ? "animate-pulse bg-amber-400" : "bg-emerald-400")} />
            {pending ? "Sedang memproses..." : "Fasilitator Aksi & Evaluasi"}
          </p>
        </div>
        {messages.length > 0 && (
          <button type="button" onClick={reset} disabled={pending} title="Mulai ulang diskusi" className="cursor-pointer rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white disabled:opacity-40">
            <RotateCcw className="size-4" />
          </button>
        )}
      </header>

      <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto bg-brand-soft/40 p-4" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={cn("flex animate-fade-up gap-2.5", m.role === "USER" && "flex-row-reverse")}>
            {m.role === "ASSISTANT" ? (
              <RobotAvatar size="sm" />
            ) : (
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">{getInitials(userName) || "A"}</span>
            )}
            <div className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed", m.role === "ASSISTANT" ? "rounded-tl-sm bg-white text-slate-700 shadow-sm" : "rounded-tr-sm bg-brand text-white")}>
              <RichText text={m.content} />
            </div>
          </div>
        ))}
        {pendingText && (
          <div className="flex flex-row-reverse gap-2.5 opacity-70">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">{getInitials(userName) || "A"}</span>
            <div className="max-w-[85%] whitespace-pre-line rounded-2xl rounded-tr-sm bg-brand px-4 py-2.5 text-sm text-white">{pendingText}</div>
          </div>
        )}
        {pending && (
          <div className="flex gap-2.5" role="status" aria-label="AI Tutor sedang mengetik">
            <RobotAvatar size="sm" />
            <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-white px-4 py-3 shadow-sm">
              {[0, 150, 300].map((d) => <span key={d} className="size-2 animate-bounce rounded-full bg-purple-400" style={{ animationDelay: `${d}ms` }} />)}
            </div>
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
            {!messages.length && <button type="button" onClick={retryStart} className="ml-2 cursor-pointer font-semibold underline">Coba lagi</button>}
          </div>
        )}
      </div>

      <div className="space-y-3 border-t border-slate-100 p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className="flex items-end gap-2"
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(draft);
              }
            }}
            rows={2}
            maxLength={2000}
            placeholder="Tulis jawaban Anda... (Enter untuk kirim, Shift+Enter baris baru)"
            disabled={!messages.length && pending}
            className="max-h-40 min-h-11 flex-1 resize-y rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
          <Button type="submit" variant="brand" size="md" disabled={pending || !draft.trim()} aria-label="Kirim pesan" className="px-4">
            <SendHorizontal className="size-4" />
          </Button>
        </form>
        <Button type="button" variant="primary" full onClick={onGeneratePlan} disabled={!hasUserReply || pending || generating}>
          <FileText className="size-4" />
          {generating ? "Menyusun dokumen..." : "Susun Dokumen Rencana"}
        </Button>
        {!hasUserReply && <p className="text-center text-[11px] text-muted">Diskusikan rencana Anda terlebih dahulu sebelum menyusun dokumen.</p>}
      </div>
    </section>
  );
}
