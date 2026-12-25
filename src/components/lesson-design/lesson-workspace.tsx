"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronsDownUp, ChevronsUpDown, CloudOff, FileText, Loader2, MessageSquareText, NotebookPen } from "lucide-react";
import { generateLessonPlan, saveLessonProgress, type TutorChatMessage } from "@/actions/lesson-design";
import { Button } from "@/components/ui/button";
import { APPLY_QUESTION_COUNT, IDENTITY_FIELDS, QUESTIONS, RESULT_STAGE, STAGES } from "@/config/lesson-design";
import type { AnswersState, CanvasState, LessonPlan } from "@/lib/lesson-design";
import { cn } from "@/lib/utils";
import { PlanDocument } from "./plan-document";
import { IdentitySheet, QuestionSheet, isAnswered, scrollToCard } from "./question-sheet";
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

const APPLY_QUESTIONS = QUESTIONS.slice(0, APPLY_QUESTION_COUNT);
const ACTION_QUESTIONS = QUESTIONS.slice(APPLY_QUESTION_COUNT);
/** Bobot progres: Pendahuluan + Konsep + Identitas + 8 pertanyaan. */
const TOTAL_STEPS = 3 + QUESTIONS.length;

const IDENTITY_ID = "q-identity";
const cardId = (key: string) => `q-${key}`;

/** Kartu yang terbuka saat halaman dimuat: yang pertama belum lengkap di tiap tahap; sisanya dilipat. */
function initialOpenCards(answers: AnswersState) {
  const open = new Set<string>();
  const identityDone = IDENTITY_FIELDS.every((f) => answers.identity[f.key].trim());
  const firstApply = !identityDone ? IDENTITY_ID : APPLY_QUESTIONS.find((q) => !isAnswered(answers.questions[q.key]));
  if (firstApply) open.add(typeof firstApply === "string" ? firstApply : cardId(firstApply.key));
  const firstAction = ACTION_QUESTIONS.find((q) => !isAnswered(answers.questions[q.key]));
  if (firstAction) open.add(cardId(firstAction.key));
  return open;
}

type SaveState = "idle" | "saving" | "saved" | "error";
type QKey = (typeof QUESTIONS)[number]["key"];

export function LessonWorkspace({ initial }: { initial: WorkspaceInitial }) {
  const [stage, setStage] = useState(initial.plan ? initial.stage : Math.min(initial.stage, RESULT_STAGE - 1));
  const [furthest, setFurthest] = useState(initial.plan ? RESULT_STAGE : initial.stage);
  // Canvas tidak lagi diisi lewat UI; data lama tetap dikirim balik apa adanya.
  const canvas = initial.canvas;
  const [answers, setAnswers] = useState(initial.answers);
  const [plan, setPlan] = useState(initial.plan);
  const [planUpdatedAt, setPlanUpdatedAt] = useState(initial.planUpdatedAt);
  const [completed, setCompleted] = useState(initial.completed);
  const [completedAt, setCompletedAt] = useState(initial.completedAt);
  const [error, setError] = useState<string | null>(null);
  const [showInvalid, setShowInvalid] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [mobileTab, setMobileTab] = useState<"questions" | "tutor">("questions");
  const [generating, startGenerating] = useTransition();
  const [openCards, setOpenCards] = useState(() => initialOpenCards(initial.answers));

  // ---------- Lipat / buka kartu ----------
  const toggleCard = (id: string) =>
    setOpenCards((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  /** Buka kartu tujuan (opsional: lipat kartu asal), lalu gulir setelah animasi lipat selesai. */
  const revealCard = useCallback((toId: string, fromId?: string) => {
    setOpenCards((prev) => {
      const next = new Set(prev);
      if (fromId) next.delete(fromId);
      next.add(toId);
      return next;
    });
    setTimeout(() => scrollToCard(toId), fromId ? 330 : 40);
  }, []);

  const setAllCards = (ids: string[], open: boolean) =>
    setOpenCards((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (open ? next.add(id) : next.delete(id)));
      return next;
    });

  // ---------- Simpan otomatis ----------
  const latest = useRef({ stage, answers });
  const dirty = useRef(false);
  useEffect(() => {
    latest.current = { stage, answers };
  }, [stage, answers]);

  const persist = useCallback(async () => {
    const s = latest.current;
    dirty.current = false;
    setSaveState("saving");
    try {
      const res = await saveLessonProgress({ stage: s.stage, questionIndex: 0, canvas, answers: s.answers });
      setSaveState(res.ok ? "saved" : "error");
    } catch {
      setSaveState("error");
    }
  }, [canvas]);

  // Hanya simpan jika isi benar-benar berubah (bukan saat render awal).
  const snapshot = JSON.stringify({ stage, answers });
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

  // ---------- Navigasi tahap ----------
  function goTo(nextStage: number) {
    setError(null);
    setShowInvalid(false);
    setStage(nextStage);
    setFurthest((f) => Math.max(f, nextStage));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const setQuestion = (key: QKey) => (v: string) => setAnswers((a) => ({ ...a, questions: { ...a.questions, [key]: v } }));
  const identityDone = IDENTITY_FIELDS.every((f) => answers.identity[f.key].trim());
  const answeredCount = QUESTIONS.filter((q) => isAnswered(answers.questions[q.key])).length;

  /** Lanjut dari Penerapan: semua isian wajib lengkap, jika belum gulir ke yang pertama kosong. */
  function finishApply() {
    if (!identityDone) {
      setShowInvalid(true);
      setError("Lengkapi identitas pembelajaran terlebih dahulu.");
      return revealCard(IDENTITY_ID);
    }
    const missing = APPLY_QUESTIONS.find((q) => !isAnswered(answers.questions[q.key]));
    if (missing) {
      setShowInvalid(true);
      setError(`Pertanyaan "${missing.title}" belum terjawab.`);
      return revealCard(cardId(missing.key));
    }
    goTo(3);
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

  const doneSteps = (furthest >= 1 ? 1 : 0) + (furthest >= 2 ? 1 : 0) + (identityDone ? 1 : 0) + answeredCount;
  const percent = completed ? 100 : Math.round((doneSteps / TOTAL_STEPS) * 100);
  const activeStepper = Math.min(stage, STAGES.length - 1);

  const questionCards = (list: typeof QUESTIONS, offset: number, lastNextId?: string) =>
    list.map((q, i) => {
      const next = list[i + 1];
      const id = cardId(q.key);
      const nextId = next ? cardId(next.key) : lastNextId;
      return (
        <QuestionSheet
          key={q.key}
          question={q}
          number={offset + i + 1}
          value={answers.questions[q.key]}
          onChange={setQuestion(q.key)}
          open={openCards.has(id)}
          onToggle={() => toggleCard(id)}
          invalid={showInvalid && !isAnswered(answers.questions[q.key])}
          onNext={nextId ? () => (next ? revealCard(nextId, id) : (setAllCards([id], false), setTimeout(() => scrollToCard(nextId), 330))) : undefined}
          nextLabel={next ? `lanjut ke pertanyaan ${offset + i + 2}` : "selesai"}
        />
      );
    });

  const applyIds = [IDENTITY_ID, ...APPLY_QUESTIONS.map((q) => cardId(q.key))];
  const actionIds = ACTION_QUESTIONS.map((q) => cardId(q.key));

  return (
    <div className="space-y-6">
      {/* Header: progres + status simpan */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Pelatihan Computational Thinking</p>
          <h1 className="text-2xl font-extrabold">Rancang Pembelajaran + AI Tutor</h1>
        </div>
        <div className="flex items-center gap-4">
          <SaveIndicator state={saveState} onRetry={persist} />
          <div className="w-40">
            <div className="mb-1 flex justify-between text-[11px] font-semibold text-muted"><span>Progres</span><span>{percent}%</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-gradient-to-r from-brand to-purple-500 transition-all duration-500" style={{ width: `${percent}%` }} />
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
                onClick={() => goTo(i)}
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
      <div key={stage} className="animate-fade-up">
        {stage === 0 && <StageIntro />}
        {stage === 1 && <StageConcepts />}

        {stage === 2 && (
          <div className="mx-auto max-w-4xl space-y-6">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-purple-500">Penerapan</p>
              <h2 className="mt-1 text-2xl font-extrabold md:text-3xl">Terapkan CT pada kelas Anda</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-muted">Isi identitas lalu jawab pertanyaan 1–6 dari atas ke bawah. Klik judul kartu untuk membuka atau melipatnya. Jawaban tersimpan otomatis.</p>
            </div>
            <QuestionNav
              items={[{ id: IDENTITY_ID, label: "Identitas", done: identityDone }, ...APPLY_QUESTIONS.map((q, i) => ({ id: cardId(q.key), label: `${i + 1}. ${q.title}`, done: isAnswered(answers.questions[q.key]) }))]}
              onJump={(id) => revealCard(id)}
              allOpen={applyIds.every((id) => openCards.has(id))}
              onToggleAll={(open) => setAllCards(applyIds, open)}
            />
            <IdentitySheet
              values={answers.identity}
              onChange={(key, v) => setAnswers((a) => ({ ...a, identity: { ...a.identity, [key]: v } }))}
              open={openCards.has(IDENTITY_ID)}
              onToggle={() => toggleCard(IDENTITY_ID)}
              invalid={showInvalid && !identityDone}
              onNext={() => revealCard(cardId(APPLY_QUESTIONS[0].key), IDENTITY_ID)}
            />
            {questionCards(APPLY_QUESTIONS, 0, "apply-finish")}
            <div id="apply-finish" className="scroll-mt-28 rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 p-6 text-center">
              <p className="font-bold">{APPLY_QUESTIONS.every((q) => isAnswered(answers.questions[q.key])) && identityDone ? "Semua pertanyaan penerapan terjawab 🎉" : "Selesaikan semua pertanyaan di atas"}</p>
              <p className="mt-1 text-sm text-muted">Berikutnya: susun aksi &amp; evaluasi bersama AI Tutor.</p>
              {error && <p role="alert" className="mx-auto mt-3 max-w-md rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
              <Button variant="brand" className="mt-4" onClick={finishApply}>Lanjut ke Aksi &amp; Evaluasi<ArrowRight className="size-4" /></Button>
            </div>
          </div>
        )}

        {stage === 3 && (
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
              <div className="flex justify-end">
                <ToggleAllButton allOpen={actionIds.every((id) => openCards.has(id))} onToggleAll={(open) => setAllCards(actionIds, open)} />
              </div>
              {questionCards(ACTION_QUESTIONS, APPLY_QUESTION_COUNT)}
              <p className="rounded-xl bg-brand-soft px-4 py-3 text-xs text-blue-800">
                Tulis rencana awal Anda di atas, lalu matangkan bersama AI Tutor. Jika diskusi sudah cukup, tekan <strong>Susun Dokumen Rencana</strong>.
              </p>
              {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}
              <div className="flex flex-wrap gap-3">
                <Button variant="ghost" className="border border-slate-200 bg-white" onClick={() => goTo(2)}><ArrowLeft className="size-4" />Kembali ke Penerapan</Button>
                {plan && <Button variant="ghost" className="border border-slate-200 bg-white" onClick={() => goTo(RESULT_STAGE)}><FileText className="size-4" />Lihat Dokumen Rencana</Button>}
                <Button variant="brand" className="lg:hidden" onClick={() => setMobileTab("tutor")}>Diskusi dengan AI Tutor<ArrowRight className="size-4" /></Button>
              </div>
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
            onBackToTutor={() => goTo(3)}
          />
        )}
      </div>

      {/* Navigasi bawah untuk tahap materi */}
      {stage < 2 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" className="border border-slate-200 bg-white" onClick={() => goTo(stage - 1)} disabled={stage === 0}>
            <ArrowLeft className="size-4" />Kembali
          </Button>
          <Button variant="brand" onClick={() => goTo(stage + 1)}>
            {stage === 1 ? "Mulai Penerapan" : "Lanjut"}<ArrowRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

/** Navigasi lengket berisi pertanyaan; hijau = sudah terjawab, klik untuk membuka & menggulir. */
function QuestionNav({
  items,
  onJump,
  allOpen,
  onToggleAll,
}: {
  items: { id: string; label: string; done: boolean }[];
  onJump: (id: string) => void;
  allOpen: boolean;
  onToggleAll: (open: boolean) => void;
}) {
  const done = items.filter((i) => i.done).length;
  return (
    <nav aria-label="Daftar pertanyaan" className="sticky top-3 z-20 flex items-center gap-2 rounded-2xl bg-white/90 p-2 shadow-sm ring-1 ring-slate-100 backdrop-blur">
      <span className="shrink-0 rounded-xl bg-navy-900 px-3 py-1.5 text-xs font-bold text-white">{done}/{items.length}</span>
      <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={() => onJump(it.id)}
            className={cn("flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition", it.done ? "bg-emerald-50 text-emerald-700" : "text-muted hover:bg-slate-50 hover:text-ink")}
          >
            {it.done && <Check className="size-3" />}
            {it.label}
          </button>
        ))}
      </div>
      <ToggleAllButton allOpen={allOpen} onToggleAll={onToggleAll} compact />
    </nav>
  );
}

function ToggleAllButton({ allOpen, onToggleAll, compact }: { allOpen: boolean; onToggleAll: (open: boolean) => void; compact?: boolean }) {
  const Icon = allOpen ? ChevronsDownUp : ChevronsUpDown;
  const label = allOpen ? "Lipat semua" : "Buka semua";
  return (
    <button
      type="button"
      onClick={() => onToggleAll(!allOpen)}
      title={label}
      className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-navy-900 hover:text-ink"
    >
      <Icon className="size-3.5" />
      <span className={compact ? "hidden sm:inline" : undefined}>{label}</span>
    </button>
  );
}

function SaveIndicator({ state, onRetry }: { state: SaveState; onRetry: () => void }) {
  if (state === "saving") return <span className="flex items-center gap-1.5 text-xs text-muted"><Loader2 className="size-3.5 animate-spin" />Menyimpan...</span>;
  if (state === "saved") return <span className="flex items-center gap-1.5 text-xs text-emerald-600"><CheckCircle2 className="size-3.5" />Tersimpan</span>;
  if (state === "error") return <button type="button" onClick={onRetry} className="flex cursor-pointer items-center gap-1.5 text-xs text-red-600"><CloudOff className="size-3.5" />Gagal menyimpan · coba lagi</button>;
  return null;
}
