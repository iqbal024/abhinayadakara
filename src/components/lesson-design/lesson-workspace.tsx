"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, CloudOff, FileText, Loader2, MessageSquareText, NotebookPen } from "lucide-react";
import { generateLessonPlan, saveLessonProgress, type TutorChatMessage } from "@/actions/lesson-design";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { APPLY_QUESTION_COUNT, CANVAS_COLUMNS, IDENTITY_FIELDS, QUESTIONS, RESULT_STAGE, STAGES } from "@/config/lesson-design";
import type { AnswersState, CanvasState, LessonPlan } from "@/lib/lesson-design";
import { cn } from "@/lib/utils";
import { CanvasSummary, DesignCanvas } from "./design-canvas";
import { PlanDocument } from "./plan-document";
import { StageConcepts, StageIntro } from "./stage-content";
import { TutorChat } from "./tutor-chat";

export type WorkspaceInitial = {
  userName: string;
  stage: number;
  questionIndex: number;
  canvas: CanvasState;
  answers: AnswersState;
  messages: TutorChatMessage[];
  plan: LessonPlan | null;
  planUpdatedAt: string | null;
  completed: boolean;
  completedAt: string | null;
  aiConfigured: boolean;
};

/** Jumlah sub-langkah per tahap: Penerapan = Canvas + Identitas + 6 pertanyaan; Aksi = 2 pertanyaan. */
const SUB_STEPS = [1, 1, 2 + APPLY_QUESTION_COUNT, QUESTIONS.length - APPLY_QUESTION_COUNT];
const TOTAL_POSITIONS = SUB_STEPS.reduce((a, b) => a + b, 0);
const MIN_ANSWER = 10;

function position(stage: number, sub: number) {
  if (stage >= RESULT_STAGE) return TOTAL_POSITIONS;
  return SUB_STEPS.slice(0, stage).reduce((a, b) => a + b, 0) + sub;
}

type SaveState = "idle" | "saving" | "saved" | "error";

export function LessonWorkspace({ initial }: { initial: WorkspaceInitial }) {
  const [stage, setStage] = useState(initial.plan ? initial.stage : Math.min(initial.stage, RESULT_STAGE - 1));
  const [sub, setSub] = useState(Math.min(initial.questionIndex, SUB_STEPS[Math.min(initial.stage, RESULT_STAGE - 1)] - 1));
  const [furthest, setFurthest] = useState(initial.plan ? RESULT_STAGE : initial.stage);
  const [canvas, setCanvas] = useState(initial.canvas);
  const [answers, setAnswers] = useState(initial.answers);
  const [plan, setPlan] = useState(initial.plan);
  const [planUpdatedAt, setPlanUpdatedAt] = useState(initial.planUpdatedAt);
  const [completed, setCompleted] = useState(initial.completed);
  const [completedAt, setCompletedAt] = useState(initial.completedAt);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [mobileTab, setMobileTab] = useState<"questions" | "tutor">("questions");
  const [generating, startGenerating] = useTransition();

  // Simpan otomatis (debounce) setiap kali isian berubah.
  const latest = useRef({ stage, sub, canvas, answers });
  const dirty = useRef(false);
  useEffect(() => {
    latest.current = { stage, sub, canvas, answers };
  }, [stage, sub, canvas, answers]);

  const persist = useCallback(async () => {
    const s = latest.current;
    dirty.current = false;
    setSaveState("saving");
    try {
      const res = await saveLessonProgress({ stage: s.stage, questionIndex: s.sub, canvas: s.canvas, answers: s.answers });
      setSaveState(res.ok ? "saved" : "error");
    } catch {
      setSaveState("error");
    }
  }, []);

  // Hanya simpan jika isi benar-benar berubah dari data terakhir (bukan saat render awal).
  const snapshot = JSON.stringify({ stage, sub, canvas, answers });
  const lastSnapshot = useRef(snapshot);
  useEffect(() => {
    if (snapshot === lastSnapshot.current) return;
    lastSnapshot.current = snapshot;
    dirty.current = true;
    const t = setTimeout(persist, 1200);
    return () => clearTimeout(t);
  }, [snapshot, persist]);

  // Cegah kehilangan isian saat menutup tab sebelum tersimpan.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  function goTo(nextStage: number, nextSub = 0) {
    setError(null);
    setStage(nextStage);
    setSub(nextSub);
    setFurthest((f) => Math.max(f, nextStage));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /** Validasi sub-langkah saat ini; kembalikan pesan galat atau null. */
  function validate(): string | null {
    if (stage === 2 && sub === 0) {
      const empty = CANVAS_COLUMNS.filter((c) => canvas[c.key].selected.length === 0 && !canvas[c.key].note.trim());
      if (empty.length) return `Lengkapi kolom Canvas: ${empty.map((c) => c.title).join(", ")}.`;
    }
    if (stage === 2 && sub === 1) {
      const empty = IDENTITY_FIELDS.filter((f) => !answers.identity[f.key].trim());
      if (empty.length) return `Lengkapi: ${empty.map((f) => f.label).join(", ")}.`;
    }
    const q = currentQuestion();
    if (q && answers.questions[q.key].trim().length < MIN_ANSWER) return `Jawaban minimal ${MIN_ANSWER} karakter agar AI Tutor dapat memahami konteks Anda.`;
    return null;
  }

  function currentQuestion() {
    if (stage === 2 && sub >= 2) return QUESTIONS[sub - 2];
    if (stage === 3) return QUESTIONS[APPLY_QUESTION_COUNT + sub];
    return null;
  }

  function next() {
    const err = validate();
    if (err) return setError(err);
    if (sub < SUB_STEPS[stage] - 1) {
      setError(null);
      setSub(sub + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (stage < 3) goTo(stage + 1);
    else setMobileTab("tutor");
  }

  function back() {
    setError(null);
    if (sub > 0) setSub(sub - 1);
    else if (stage > 0) {
      const prev = stage - 1;
      setStage(prev);
      setSub(SUB_STEPS[prev] - 1);
    }
  }

  function generatePlan() {
    setError(null);
    startGenerating(async () => {
      await persist();
      const res = await generateLessonPlan();
      if (res.ok) {
        setPlan(res.plan);
        setPlanUpdatedAt(new Date().toISOString());
        goTo(RESULT_STAGE);
      } else setError(res.error);
    });
  }

  const flushBeforeChat = useCallback(async () => {
    if (dirty.current) await persist();
  }, [persist]);

  const pos = position(stage, sub);
  const percent = Math.round((pos / TOTAL_POSITIONS) * 100);
  const q = currentQuestion();
  const qNumber = q ? QUESTIONS.indexOf(q) + 1 : 0;
  const activeStepper = Math.min(stage, STAGES.length - 1);

  return (
    <div className="space-y-6">
      {/* Header: progres + status simpan */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Pelatihan Computational Thinking</p>
          <h1 className="text-2xl font-extrabold">Lesson Design Canvas + AI Tutor</h1>
        </div>
        <div className="flex items-center gap-4">
          <SaveIndicator state={saveState} onRetry={persist} />
          <div className="w-40">
            <div className="mb-1 flex justify-between text-[11px] font-semibold text-muted"><span>Progres</span><span>{completed ? 100 : percent}%</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-gradient-to-r from-brand to-purple-500 transition-all duration-500" style={{ width: `${completed ? 100 : percent}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Stepper */}
      <ol className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-3 shadow-sm md:grid-cols-4">
        {STAGES.map((s, i) => {
          const done = i < activeStepper || stage >= RESULT_STAGE || completed;
          const active = i === activeStepper && stage < RESULT_STAGE;
          const reachable = i <= furthest;
          return (
            <li key={s.key}>
              <button
                type="button"
                disabled={!reachable}
                onClick={() => goTo(i, 0)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition disabled:cursor-not-allowed",
                  active ? "bg-navy-900 text-white" : reachable ? "hover:bg-slate-50" : "opacity-50",
                )}
              >
                <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold", done ? "bg-emerald-500 text-white" : active ? "bg-brand text-white" : "bg-slate-100 text-slate-500")}>
                  {done ? <Check className="size-4" /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{s.label}</span>
                  <span className={cn("block truncate text-[11px]", active ? "text-slate-300" : "text-muted")}>{s.short}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {!initial.aiConfigured && stage >= 3 && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">AI Tutor belum aktif: administrator perlu mengisi <code>AI_API_KEY</code> di environment server.</p>
      )}

      {/* Konten tahap */}
      <div key={`${stage}-${sub}`} className="animate-fade-up">
        {stage === 0 && <StageIntro />}
        {stage === 1 && <StageConcepts />}
        {stage === 2 && sub === 0 && <DesignCanvas canvas={canvas} onChange={setCanvas} error={error ?? undefined} />}
        {stage === 2 && sub === 1 && (
          <StepCard eyebrow="Persiapan" title="Identitas Pembelajaran" description="Data ini dipakai AI Tutor dan muncul di dokumen rencana Anda." error={error}>
            <div className="grid gap-4 sm:grid-cols-2">
              {IDENTITY_FIELDS.map((f) => (
                <label key={f.key} className="block space-y-1.5">
                  <span className="text-xs font-semibold">{f.label} <span className="text-red-500">*</span></span>
                  <Input
                    value={answers.identity[f.key]}
                    maxLength={200}
                    placeholder={f.placeholder}
                    onChange={(e) => setAnswers({ ...answers, identity: { ...answers.identity, [f.key]: e.target.value } })}
                  />
                </label>
              ))}
            </div>
          </StepCard>
        )}
        {stage === 2 && q && (
          <QuestionCard number={qNumber} question={q} value={answers.questions[q.key]} error={error} onChange={(v) => setAnswers({ ...answers, questions: { ...answers.questions, [q.key]: v } })} />
        )}

        {stage === 3 && q && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_26rem]">
            {/* Tab mobile */}
            <div className="flex rounded-xl bg-white p-1 shadow-sm lg:hidden">
              {([["questions", "Pertanyaan", NotebookPen], ["tutor", "AI Tutor", MessageSquareText]] as const).map(([key, label, Icon]) => (
                <button key={key} type="button" onClick={() => setMobileTab(key)} className={cn("flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold", mobileTab === key ? "bg-navy-900 text-white" : "text-muted")}>
                  <Icon className="size-4" />{label}
                </button>
              ))}
            </div>
            <div className={cn("space-y-6", mobileTab !== "questions" && "hidden lg:block")}>
              <QuestionCard number={qNumber} question={q} value={answers.questions[q.key]} error={error} onChange={(v) => setAnswers({ ...answers, questions: { ...answers.questions, [q.key]: v } })} />
              <details className="rounded-2xl bg-white p-5 shadow-sm">
                <summary className="cursor-pointer text-sm font-bold">Ringkasan Lesson Design Canvas Anda</summary>
                <div className="mt-4"><CanvasSummary canvas={canvas} /></div>
              </details>
              {plan && (
                <Button variant="ghost" className="border border-slate-200 bg-white" onClick={() => goTo(RESULT_STAGE)}>
                  <FileText className="size-4" />Lihat Dokumen Rencana
                </Button>
              )}
            </div>
            <TutorChat
              userName={initial.userName}
              initialMessages={initial.messages}
              beforeSend={flushBeforeChat}
              onGeneratePlan={generatePlan}
              generating={generating}
              className={cn("lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]", mobileTab !== "tutor" && "hidden lg:flex")}
            />
          </div>
        )}

        {stage >= RESULT_STAGE && plan && (
          <PlanDocument
            plan={plan}
            planUpdatedAt={planUpdatedAt}
            completed={completed}
            completedAt={completedAt}
            onPlanChange={(p) => {
              setPlan(p);
              setPlanUpdatedAt(new Date().toISOString());
            }}
            onCompleted={() => {
              setCompleted(true);
              setCompletedAt(new Date().toISOString());
            }}
            onBackToTutor={() => goTo(3, 0)}
          />
        )}
      </div>

      {/* Navigasi bawah */}
      {stage < RESULT_STAGE && (
        <div className={cn("flex flex-wrap items-center justify-between gap-3", stage === 3 && mobileTab === "tutor" && "hidden lg:flex")}>
          <Button variant="ghost" className="border border-slate-200 bg-white" onClick={back} disabled={stage === 0 && sub === 0}>
            <ArrowLeft className="size-4" />Kembali
          </Button>
          {stage === 3 && error && sub === SUB_STEPS[3] - 1 && <p role="alert" className="text-sm text-red-600">{error}</p>}
          {!(stage === 3 && sub === SUB_STEPS[3] - 1) ? (
            <Button variant="brand" onClick={next}>
              {stage === 2 && sub === SUB_STEPS[2] - 1 ? "Lanjut ke Aksi & Evaluasi" : "Lanjut"}<ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button variant="brand" className="lg:hidden" onClick={() => { const err = validate(); if (err) setError(err); else setMobileTab("tutor"); }}>
              Diskusi dengan AI Tutor<ArrowRight className="size-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function SaveIndicator({ state, onRetry }: { state: SaveState; onRetry: () => void }) {
  if (state === "saving") return <span className="flex items-center gap-1.5 text-xs text-muted"><Loader2 className="size-3.5 animate-spin" />Menyimpan...</span>;
  if (state === "saved") return <span className="flex items-center gap-1.5 text-xs text-emerald-600"><CheckCircle2 className="size-3.5" />Tersimpan</span>;
  if (state === "error") return <button type="button" onClick={onRetry} className="flex cursor-pointer items-center gap-1.5 text-xs text-red-600"><CloudOff className="size-3.5" />Gagal menyimpan · coba lagi</button>;
  return null;
}

function StepCard({ eyebrow, title, description, error, children }: { eyebrow: string; title: string; description: string; error: string | null; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm md:p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-purple-500">{eyebrow}</p>
      <h2 className="mt-1 text-xl font-extrabold">{title}</h2>
      <p className="mb-6 mt-1 text-sm text-muted">{description}</p>
      {children}
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}
    </section>
  );
}

function QuestionCard({ number, question, value, error, onChange }: { number: number; question: (typeof QUESTIONS)[number]; value: string; error: string | null; onChange: (v: string) => void }) {
  return (
    <section className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm md:p-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-purple-500">Pertanyaan {number} dari {QUESTIONS.length}</p>
        <div className="flex gap-1">
          {QUESTIONS.map((qq, i) => <span key={qq.key} className={cn("h-1.5 w-5 rounded-full", i < number ? "bg-brand" : "bg-slate-200")} />)}
        </div>
      </div>
      <h2 className="text-xl font-extrabold">{question.title}</h2>
      <p className="mt-1 font-medium text-slate-700">{question.prompt}</p>
      <p className="mt-2 rounded-lg bg-brand-soft px-3 py-2 text-xs text-blue-700">{question.hint}</p>
      <Textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={question.placeholder} rows={7} maxLength={5000} className="mt-4" aria-label={question.prompt} />
      <p className="mt-1 text-right text-[11px] text-muted">{value.length}/5000</p>
      {error && <p role="alert" className="mt-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}
    </section>
  );
}
