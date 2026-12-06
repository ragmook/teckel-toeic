"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Flag, Timer as TimerIcon, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ListeningPlayer from "./ListeningPlayer";
import ReadingDocument, { GraphicTable, renderRich } from "./ReadingDocument";
import { DogBubble, Meter } from "./ui";
import type { DogMood } from "./Dachshund";
import { CORRECT_LINES, SKILL_TIPS, START_LINES, TIME_UP, WRONG_LINES, comboLine, pick, pickStable } from "@/data/dogLines";
import { LETTERS, PART_INFO, SKILL_LABELS } from "@/data/toeicQuestions";
import type { AccessoryId, AnswerResult, Coat } from "@/lib/game";
import { usePrefs } from "@/lib/prefs";
import { PART_LABEL, type SessionPlan } from "@/lib/selection";
import type { Exercise, Question } from "@/lib/types";

export interface QuizOutcome {
  results: AnswerResult[];
  maxCombo: number;
  timedOut: boolean;
  /** Toutes les questions ont reçu une réponse. */
  completed: boolean;
}

interface Step {
  ex: Exercise;
  q: Question;
  /** Rang de la question dans l'exercice d'origine (numéro du blanc en Part 6). */
  qi: number;
  bone: boolean;
  itemIndex: number;
}

function formatTime(s: number): string {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Compte à rebours : la date de départ est lue dans l'effet, jamais pendant le rendu. */
function Countdown({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
  const [remaining, setRemaining] = useState(seconds);
  const expireRef = useRef(onExpire);
  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);
  useEffect(() => {
    const start = Date.now();
    let fired = false;
    const id = setInterval(() => {
      const left = Math.max(0, seconds - Math.floor((Date.now() - start) / 1000));
      setRemaining(left);
      if (left === 0 && !fired) {
        fired = true;
        clearInterval(id);
        expireRef.current();
      }
    }, 250);
    return () => clearInterval(id);
  }, [seconds]);
  const low = remaining <= 30;
  return (
    <span
      className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-black tabular-nums ${
        low ? "animate-pulse bg-rose text-rose-ink" : "bg-caramel-soft text-caramel-ink"
      }`}
      role="timer"
      aria-label={`Temps restant : ${formatTime(remaining)}`}
    >
      <TimerIcon className="h-4 w-4" aria-hidden="true" />
      {formatTime(remaining)}
    </span>
  );
}

function SceneCard({ ex }: { ex: Exercise }) {
  if (!ex.scene) return null;
  return (
    <figure className="card overflow-hidden">
      <div className="relative flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-caramel-soft via-cream to-meadow-soft">
        <span
          className="select-none whitespace-nowrap px-4 text-center text-[clamp(2.25rem,9vw,3.75rem)] leading-none lg:text-[clamp(2.25rem,4.2vw,3.75rem)]"
          aria-hidden="true"
        >
          {ex.scene.emoji}
        </span>
        <span className="absolute left-3 top-3 rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-ink-soft">
          📷 Photo simulée
        </span>
      </div>
      <figcaption className="p-4 text-sm leading-relaxed">
        <span className="font-black">La photo : </span>
        {ex.scene.description}
      </figcaption>
    </figure>
  );
}

function sentenceForBlank(ex: Exercise, qi: number): string | null {
  const token = `{{${qi + 1}}}`;
  for (const d of ex.documents ?? []) for (const p of d.paragraphs ?? []) if (p.includes(token)) return p;
  return null;
}

/** Le support d'un exercice (photo, audio, graphique, document). */
export function Stimulus({
  ex,
  answers,
  currentQuestionId,
  revealScript,
}: {
  ex: Exercise;
  answers: Record<string, number | null>;
  currentQuestionId: string;
  revealScript: boolean;
}) {
  const [prefs, setPrefs] = usePrefs();
  const blankCtx = { exercise: ex, answers, currentQuestionId };
  return (
    <div className="space-y-4">
      {ex.part === 1 && <SceneCard ex={ex} />}
      {ex.part <= 4 && (
        <ListeningPlayer
          key={ex.id}
          exercise={ex}
          rate={prefs.rate}
          onRateChange={(rate) => setPrefs((p) => ({ ...p, rate }))}
          singlePlay={prefs.singlePlay}
          helpScript={prefs.showScript}
          revealScript={revealScript}
        />
      )}
      {ex.graphic && (
        <div className="card p-4">
          <p className="mb-2 text-xs font-black uppercase tracking-wider text-lavender-ink">Look at the graphic</p>
          <GraphicTable table={ex.graphic} />
        </div>
      )}
      {(ex.part === 6 || ex.part === 7) && <ReadingDocument exercise={ex} ctx={blankCtx} />}
    </div>
  );
}

export function QuestionPrompt({ ex, q, qi, answered }: { ex: Exercise; q: Question; qi: number; answered: boolean }) {
  return (
    <>
      {ex.part === 1 && <p className="text-lg font-black">Écoute les 4 phrases : laquelle décrit le mieux la photo ?</p>}
      {ex.part === 2 && <p className="text-lg font-black">Écoute la question et les 3 réponses : choisis la plus logique.</p>}
      {ex.part === 5 && q.prompt && (
        <p className="text-lg font-bold leading-relaxed sm:text-xl">
          {q.prompt.split("-------").map((chunk, i, arr) => (
            <span key={i}>
              {chunk}
              {i < arr.length - 1 &&
                (answered ? (
                  <span className="rounded-md bg-meadow px-1.5 text-meadow-ink">{q.choices[q.answer]}</span>
                ) : (
                  <span className="mx-1 inline-block w-20 border-b-4 border-dotted border-caramel-strong align-middle" />
                ))}
            </span>
          ))}
        </p>
      )}
      {ex.part === 6 && <p className="text-lg font-black">Choisis le meilleur mot ou la meilleure phrase pour le blanc ({qi + 1}).</p>}
      {(ex.part === 3 || ex.part === 4 || ex.part === 7) && q.prompt && (
        <p className="whitespace-pre-line text-lg font-black leading-snug">{q.prompt}</p>
      )}
    </>
  );
}

export function ChoiceList({
  ex,
  q,
  chosen,
  onChoose,
  hideSpoken,
  revealAnswer = true,
}: {
  ex: Exercise;
  q: Question;
  chosen: number | null | undefined;
  onChoose: (i: number) => void;
  hideSpoken: boolean;
  /** false en arène live : on montre seulement si sa propre réponse est juste. */
  revealAnswer?: boolean;
}) {
  const answered = chosen !== undefined;
  const spokenChoices = ex.part === 1 || ex.part === 2;
  return (
    <ul className="mt-4 space-y-2.5" role="list">
      {q.choices.map((c, i) => {
        const isChosen = chosen === i;
        const isRight = i === q.answer;
        const showRight = answered && isRight && (revealAnswer || isChosen);
        const hideText = spokenChoices && !answered && hideSpoken;
        let style = "border-ink/10 bg-white hover:border-caramel-strong hover:bg-caramel-soft";
        if (showRight) style = "border-meadow-strong bg-meadow-soft";
        else if (answered && isChosen) style = "border-rose-strong bg-rose-soft";
        else if (answered) style = "border-ink/5 bg-white opacity-70";
        return (
          <li key={i}>
            <motion.button
              type="button"
              onClick={() => onChoose(i)}
              disabled={answered}
              whileTap={answered ? undefined : { scale: 0.98 }}
              animate={answered && isChosen && !isRight ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
              transition={{ duration: 0.35 }}
              className={`flex w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition disabled:cursor-default ${style}`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                  showRight ? "bg-meadow-strong text-ink" : answered && isChosen ? "bg-rose-strong text-ink" : "bg-caramel-soft text-caramel-ink"
                }`}
              >
                {showRight ? (
                  <Check className="h-5 w-5" aria-label="Bonne réponse" />
                ) : answered && isChosen ? (
                  <X className="h-5 w-5" aria-label="Ta réponse" />
                ) : (
                  LETTERS[i]
                )}
              </span>
              <span className="font-semibold">
                {hideText ? (
                  <span className="text-ink-soft">Proposition ({LETTERS[i]})</span>
                ) : (
                  <>
                    {(answered || !spokenChoices) && <span className="sr-only">({LETTERS[i]}) </span>}
                    {c}
                  </>
                )}
              </span>
            </motion.button>
          </li>
        );
      })}
    </ul>
  );
}

export default function QuizRunner({
  plan,
  title,
  dog,
  napping = false,
  battle = false,
  onFinish,
  onQuit,
}: {
  plan: SessionPlan;
  title?: string;
  dog: { name: string; coat: Coat; accessories: AccessoryId[] };
  napping?: boolean;
  /** Mode duel : pas d'explication pendant la partie (elles sont dans le bilan). */
  battle?: boolean;
  onFinish: (o: QuizOutcome) => void;
  onQuit: () => void;
}) {
  const [prefs] = usePrefs();
  const steps: Step[] = useMemo(
    () =>
      plan.items.flatMap((it, itemIndex) =>
        it.questions.map((q) => ({ ex: it.exercise, q, qi: it.exercise.questions.indexOf(q), bone: it.bone, itemIndex })),
      ),
    [plan],
  );
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [times, setTimes] = useState<Record<string, number>>({});
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [asleep, setAsleep] = useState(napping);
  const [coach, setCoach] = useState<{ mood: DogMood; message: string }>(() => ({
    mood: napping ? "sleeping" : "excited",
    message: napping
      ? `${dog.name} fait la sieste sous sa couverture… Réussis une question pour le réveiller en douceur 💤`
      : `${pickStable(START_LINES(dog.name), plan.questionCount)} ${plan.questionCount} question${plan.questionCount > 1 ? "s" : ""}${
          plan.timeLimit ? `, ${Math.round(plan.timeLimit / 60)} min au chrono` : ", sans chrono"
        }.`,
  }));
  const finishedRef = useRef(false);
  const shownAtRef = useRef(0);

  const step = steps[index];
  const { ex, q, qi } = step;
  const chosen = answers[q.id];
  const answered = chosen !== undefined;
  const exerciseDone = plan.items[step.itemIndex].questions.every((qq) => answers[qq.id] !== undefined);

  // Chronomètre de la question : démarre quand elle s'affiche
  useEffect(() => {
    shownAtRef.current = Date.now();
  }, [q.id]);

  const finish = useCallback(
    (timedOut: boolean, finalAnswers: Record<string, number | null>, finalTimes: Record<string, number>, best: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
      const results: AnswerResult[] = steps
        .filter((s) => finalAnswers[s.q.id] !== undefined)
        .map((s) => ({
          questionId: s.q.id,
          exerciseId: s.ex.id,
          part: s.ex.part,
          skill: s.q.skill,
          level: s.ex.level,
          correct: finalAnswers[s.q.id] === s.q.answer,
          chosen: finalAnswers[s.q.id] ?? null,
          ms: finalTimes[s.q.id] ?? 0,
          bone: s.bone,
        }));
      onFinish({ results, maxCombo: best, timedOut, completed: results.length === steps.length });
    },
    [onFinish, steps],
  );

  const choose = useCallback(
    (i: number) => {
      if (answered || finishedRef.current || i < 0 || i >= q.choices.length) return;
      const ok = i === q.answer;
      const ms = Date.now() - shownAtRef.current;
      setAnswers((a) => ({ ...a, [q.id]: i }));
      setTimes((t) => ({ ...t, [q.id]: ms }));
      if (ok) {
        const next = combo + 1;
        setCombo(next);
        setMaxCombo((m) => Math.max(m, next));
        if (asleep) {
          setAsleep(false);
          setCoach({ mood: "excited", message: `${dog.name} ouvre un œil, s'étire… et se réveille tout content ! Bonne réponse 🌞` });
          return;
        }
        const special = comboLine(dog.name, next);
        setCoach({ mood: special ? "excited" : "happy", message: special ?? pick(CORRECT_LINES(dog.name)) });
      } else {
        setCombo(0);
        if (asleep) {
          setCoach({ mood: "sleeping", message: `${dog.name} ronfle encore un peu… La prochaine bonne réponse le réveillera 💤` });
          return;
        }
        const tip = battle ? undefined : SKILL_TIPS[q.skill];
        setCoach({ mood: "sad_supportive", message: `${pick(WRONG_LINES(dog.name))}${tip ? ` ${tip}` : ""}` });
      }
    },
    [answered, asleep, battle, combo, dog.name, q],
  );

  const next = useCallback(() => {
    if (!answered) return;
    if (index >= steps.length - 1) {
      finish(false, answers, times, maxCombo);
      return;
    }
    const nextStep = steps[index + 1];
    setIndex(index + 1);
    if (nextStep.ex.id !== ex.id && !asleep) {
      setCoach({
        mood: "thinking",
        message: nextStep.bone
          ? `${dog.name} a déterré un os 🦴 : une question que tu avais ratée. À toi de la croquer !`
          : nextStep.ex.part <= 2
            ? "Nouvel audio ! Concentre-toi, puis lance l'écoute 🎧"
            : nextStep.ex.part <= 4
              ? "Nouvel audio ! Lis d'abord les questions, puis lance l'écoute 🎧"
              : nextStep.ex.part === 5
                ? "Regarde les mots autour du blanc avant de lire les options 👀"
                : "Nouveau document ! Survole la question avant de lire en détail.",
      });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [answered, answers, asleep, dog.name, ex.id, finish, index, maxCombo, steps, times]);

  // Clavier : A-D / 1-4 pour répondre, Entrée pour continuer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (e.key === "Enter" && answered) {
        e.preventDefault();
        next();
        return;
      }
      const k = e.key.toLowerCase();
      const idx = "abcd".indexOf(k) >= 0 ? "abcd".indexOf(k) : "1234".indexOf(k);
      if (idx >= 0 && !answered && !e.metaKey && !e.ctrlKey && !e.altKey) choose(idx);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, choose, next]);

  const onExpire = useCallback(() => {
    setCoach({ mood: "sad_supportive", message: TIME_UP });
    finish(true, answers, times, maxCombo);
  }, [answers, finish, maxCombo, times]);

  const quit = () => {
    const done = Object.keys(answers).length;
    const msg = battle
      ? "Abandonner le duel ? Il ne sera pas enregistré."
      : "Rentrer à la maison ? Tes réponses déjà données seront quand même enregistrées.";
    if (done === 0 || window.confirm(msg)) {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      if (done > 0 && !battle) finish(false, answers, times, maxCombo);
      else onQuit();
    }
  };

  const part6Sentence = ex.part === 6 ? sentenceForBlank(ex, qi) : null;
  const blankCtx = { exercise: ex, answers, currentQuestionId: q.id };

  const questionPanel = (
    <div className="space-y-4">
      <div className="card p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-wider">
          <span className={`rounded-full px-2.5 py-0.5 ${ex.part <= 4 ? "bg-lavender text-lavender-ink" : "bg-meadow text-meadow-ink"}`}>
            Part {ex.part}
          </span>
          {step.bone && <span className="rounded-full bg-caramel px-2.5 py-0.5 text-caramel-ink">🦴 Os à ronger</span>}
          {/* Le titre peut souffler la réponse : il n'apparaît qu'une fois l'exercice terminé */}
          <span className="text-ink-soft">{exerciseDone && !battle ? ex.title : PART_INFO[ex.part].name}</span>
          {ex.questions.length > 1 && (
            <span className="ml-auto rounded-full bg-cream px-2 py-0.5 text-ink-soft">
              Question {qi + 1}/{ex.questions.length}
            </span>
          )}
        </div>

        <QuestionPrompt ex={ex} q={q} qi={qi} answered={answered} />
        {part6Sentence && !answered && (
          <p className="mt-2 rounded-2xl bg-cream px-3 py-2 text-sm text-ink-soft lg:hidden">{renderRich(part6Sentence, blankCtx)}</p>
        )}

        <ChoiceList ex={ex} q={q} chosen={chosen} onChoose={choose} hideSpoken={!prefs.showScript} />

        <AnimatePresence>
          {answered && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-4 rounded-2xl p-4 ${chosen === q.answer ? "bg-meadow-soft" : "bg-rose-soft"}`}
              role="status"
            >
              <p className={`flex items-center gap-2 font-black ${chosen === q.answer ? "text-meadow-ink" : "text-rose-ink"}`}>
                {chosen === q.answer ? (
                  <>
                    <Check className="h-5 w-5" aria-hidden="true" /> Bonne réponse !
                  </>
                ) : (
                  <>
                    <Flag className="h-5 w-5" aria-hidden="true" /> Bonne réponse : ({LETTERS[q.answer]})
                    {ex.part === 1 || ex.part === 2 ? "" : ` ${q.choices[q.answer]}`}
                  </>
                )}
              </p>
              {!battle && (
                <>
                  <p className="mt-2 text-[15px] leading-relaxed">{q.explanation}</p>
                  <p className="mt-2 text-xs font-bold text-ink-soft">Compétence : {SKILL_LABELS[q.skill]}</p>
                  {chosen !== q.answer && (
                    <p className="mt-1 text-xs font-bold text-caramel-ink">
                      🦴 Enterrée dans le jardin : {dog.name} te la ressortira demain.
                    </p>
                  )}
                </>
              )}
              {battle && <p className="mt-1 text-sm text-ink-soft">Les explications t&apos;attendent dans le bilan du duel.</p>}
              <button type="button" onClick={next} className="btn mt-4 w-full bg-caramel-strong text-ink" autoFocus>
                {index >= steps.length - 1 ? "Voir mon bilan" : "Question suivante"}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="card p-3 sm:p-4">
        <DogBubble coat={dog.coat} mood={coach.mood} message={coach.message} accessories={dog.accessories} />
      </div>
    </div>
  );

  const twoColumns = ex.part !== 5;

  return (
    <div className="space-y-5">
      <div className="card flex flex-wrap items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={quit}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-ink-soft hover:text-ink"
          aria-label="Quitter"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 text-sm font-extrabold">
            <span className="truncate">{title ?? (plan.part ? PART_LABEL(plan.part) : "Balade")}</span>
            <span className="whitespace-nowrap text-ink-soft">
              {index + 1} / {steps.length}
            </span>
          </div>
          <Meter
            value={(index + (answered ? 1 : 0)) / steps.length}
            label={`Progression : question ${index + 1} sur ${steps.length}`}
            tone="meadow"
            height="h-2.5"
          />
        </div>
        <div className="flex items-center gap-2">
          {combo >= 2 && (
            <motion.span
              key={combo}
              initial={{ scale: 1.4 }}
              animate={{ scale: 1 }}
              className="rounded-full bg-rose px-3 py-1.5 text-sm font-black text-rose-ink"
            >
              Combo x{combo}
            </motion.span>
          )}
          {plan.timeLimit !== null && <Countdown seconds={plan.timeLimit} onExpire={onExpire} />}
        </div>
      </div>

      {twoColumns ? (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <motion.div
            key={`${step.itemIndex}-${ex.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:pb-2"
          >
            <Stimulus ex={ex} answers={answers} currentQuestionId={q.id} revealScript={exerciseDone} />
          </motion.div>
          <motion.div key={q.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }}>
            {questionPanel}
          </motion.div>
        </div>
      ) : (
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22 }}
          className="mx-auto max-w-2xl"
        >
          {questionPanel}
        </motion.div>
      )}
    </div>
  );
}
