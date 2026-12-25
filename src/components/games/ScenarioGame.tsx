import { useI18n } from "@/game/i18n";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, MessageSquare, XCircle } from "lucide-react";
import type { ScenarioStep } from "@/game/types";
import { gradedResult } from "@/game/scoring";
import { sfx } from "@/game/sound";
import { GameButton } from "../ui";
import { seededShuffle, seedFrom, type GameProps } from "./shared";

export function ScenarioGame({ step, hints, solveTick = 0, onProgress, onDone }: GameProps<ScenarioStep>) {
  const { t, fmt } = useI18n();
  const [idx, setIdx] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const item = step.items[idx]!;
  const last = idx === step.items.length - 1;
  // Shuffle the options deterministically so the correct answer is no longer
  // always first; correctness is tracked by the option object, not its index.
  const options = useMemo(() => seededShuffle(item.options, seedFrom(step.title + "#" + idx)), [step, idx, item.options]);
  const handledSolve = useRef(0);

  const choose = (i: number) => {
    if (solved || picked.includes(i)) return;
    const opt = options[i]!;
    const p = [...picked, i];
    setPicked(p);
    if (opt.correct) {
      sfx.correct();
      setSolved(true);
      const ft = p.length === 1 ? firstTry + 1 : firstTry;
      setFirstTry(ft);
      onProgress({ found: ft, required: step.items.length, wrong: 0, last: "correct" });
    } else {
      sfx.wrong();
      onProgress({ found: firstTry, required: step.items.length, wrong: 1, last: "wrong" });
    }
  };

  useEffect(() => {
    if (!solveTick || solveTick <= handledSolve.current) return;
    handledSolve.current = solveTick;
    if (!solved) {
      const correctIdx = options.findIndex((o) => o.correct);
      if (correctIdx >= 0) choose(correctIdx);
    } else if (!last) {
      next();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solveTick]);

  const next = () => {
    if (last) return onDone(gradedResult(firstTry, step.items.length, hints, step.final));
    setIdx(idx + 1);
    setPicked([]);
    setSolved(false);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex gap-1.5">
        {step.items.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i < idx ? "bg-primary" : i === idx ? "bg-gold" : "bg-muted"}`} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}>
          <div className="relative mb-5 rounded-2xl border border-border bg-card p-5 shadow-glow">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs text-primary">
              <MessageSquare className="h-3.5 w-3.5" aria-hidden /> {item.speaker}
            </div>
            <p className="font-display text-lg leading-relaxed md:text-xl">{item.prompt}</p>
            <div className="absolute -bottom-2 start-10 h-4 w-4 rotate-45 border-b border-e border-border bg-card" />
          </div>
          <div className="grid gap-3">
            {options.map((o, i) => {
              const was = picked.includes(i);
              return (
                <div key={i}>
                  <button
                    onClick={() => choose(i)}
                    disabled={solved && !was}
                    className={`flex w-full items-center gap-3 rounded-xl border-2 p-4 text-start transition ${
                      was ? (o.correct ? "border-success bg-success/10" : "border-destructive bg-destructive/10") : "border-border bg-secondary/50 hover:-translate-y-0.5 hover:border-primary"
                    } disabled:opacity-40`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted font-display">{t.letters[i]}</span>
                    <span className="flex-1">{o.text}</span>
                    {was && (o.correct ? <CheckCircle2 className="h-5 w-5 text-success" aria-label={t.correct} /> : <XCircle className="h-5 w-5 text-destructive" aria-label={t.wrong} />)}
                  </button>
                  {was && <p className="mt-1 px-2 text-sm text-muted-foreground">{o.feedback}</p>}
                </div>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="mt-5 flex justify-end">
        <GameButton variant="gold" disabled={!solved} onClick={next}>
          {last ? t.finish : t.nextSituation}
        </GameButton>
      </div>
    </div>
  );
}
