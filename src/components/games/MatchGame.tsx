import { useI18n } from "@/game/i18n";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { Check, Link2, ShieldAlert, ShieldCheck, X } from "lucide-react";
import type { MatchStep } from "@/game/types";
import { gradedResult } from "@/game/scoring";
import { sfx } from "@/game/sound";
import { GameButton } from "../ui";
import { seededShuffle, type GameProps } from "./shared";

export function MatchGame({ step, hints, solveTick = 0, onProgress, onDone }: GameProps<MatchStep>) {
  const { t, fmt } = useI18n();
  const defenses = useMemo(() => seededShuffle(step.pairs, step.pairs.length * 7 + 3), [step]);
  /** threatId -> defenseId */
  const [assign, setAssign] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [firstScore, setFirstScore] = useState<number | null>(null);
  const handledSolve = useRef(0);

  const used = new Set(Object.values(assign));
  const allPlaced = Object.keys(assign).length === step.pairs.length;
  const correctCount = step.pairs.filter((p) => assign[p.id] === p.id).length;

  const placeOn = (threatId: string) => {
    if (!selected) return;
    sfx.click();
    const next = { ...assign };
    for (const k of Object.keys(next)) if (next[k] === selected) delete next[k];
    next[threatId] = selected;
    setAssign(next);
    setSelected(null);
    setChecked(false);
  };

  const check = () => {
    setChecked(true);
    const score = correctCount;
    if (firstScore === null) setFirstScore(score);
    if (score === step.pairs.length) sfx.correct();
    else sfx.wrong();
    onProgress({ found: score, required: step.pairs.length, wrong: step.pairs.length - score, last: score === step.pairs.length ? "correct" : "wrong" });
    // remove wrong placements so the player can fix them
    if (score < step.pairs.length) {
      setTimeout(() => {
        setAssign((a) => Object.fromEntries(Object.entries(a).filter(([t, d]) => t === d)));
        setChecked(false);
      }, 1600);
    }
  };

  useEffect(() => {
    if (!solveTick || solveTick <= handledSolve.current) return;
    handledSolve.current = solveTick;
    const target = step.pairs.find((p) => assign[p.id] !== p.id);
    if (!target) {
      if (allPlaced && !checked) check();
      return;
    }
    sfx.correct();
    setAssign((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next)) if (next[k] === target.id) delete next[k];
      next[target.id] = target.id;
      return next;
    });
    setSelected(null);
    setChecked(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solveTick]);

  const solved = firstScore !== null && correctCount === step.pairs.length && checked;
  const finalLocked = step.final && firstScore !== null;

  return (
    <div className="grid gap-5 md:grid-cols-[1.2fr_1fr]">
      <div className="space-y-3">
        <div className="flex items-center gap-2 font-display text-primary">
          <ShieldAlert className="h-4 w-4" aria-hidden /> {t.threats}
        </div>
        {step.pairs.map((p) => {
          const d = assign[p.id];
          const def = step.pairs.find((x) => x.id === d);
          const ok = checked && d === p.id;
          const bad = checked && d && d !== p.id;
          return (
            <motion.button
              key={p.id}
              layout
              onClick={() => (selected ? placeOn(p.id) : d && !finalLocked && setAssign(({ [p.id]: _, ...rest }) => rest))}
              className={`flex w-full flex-col gap-2 rounded-xl border-2 p-3 text-start transition ${
                ok ? "border-success bg-success/10" : bad ? "border-destructive bg-destructive/10 anim-shake" : selected ? "border-primary/70 bg-primary/5" : "border-border bg-card"
              }`}
              aria-label={`${p.threat}${def ? ` — ${def.defense}` : ""}`}
            >
              <span className="font-semibold">{p.threat}</span>
              <span className={`flex min-h-10 items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-sm ${def ? "border-primary/60 bg-primary/10" : "border-muted-foreground/40 text-muted-foreground"}`}>
                <Link2 className="h-4 w-4 shrink-0" aria-hidden />
                {def ? def.defense : selected ? t.tapToLink : t.slot}
                {ok && <Check className="ms-auto h-4 w-4 text-success" aria-label={t.correct} />}
                {bad && <X className="ms-auto h-4 w-4 text-destructive" aria-label={t.wrong} />}
              </span>
            </motion.button>
          );
        })}
      </div>
      <div className="space-y-3">
        <div className="flex items-center gap-2 font-display text-teal">
          <ShieldCheck className="h-4 w-4" aria-hidden /> {t.defenses}
        </div>
        <div className="flex flex-wrap gap-2 md:flex-col">
          {defenses.map((d) => (
            <button
              key={d.id}
              disabled={used.has(d.id)}
              aria-pressed={selected === d.id}
              onClick={() => {
                sfx.click();
                setSelected(selected === d.id ? null : d.id);
              }}
              className={`rounded-xl border-2 px-3 py-2.5 text-start text-sm transition ${
                selected === d.id ? "border-gold bg-gold/15 shadow-glow" : "border-teal/40 bg-teal/10 hover:border-teal"
              } disabled:opacity-30`}
            >
              {d.defense}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">{t.matchHelp}</p>
        {solved ? (
          <GameButton variant="gold" className="w-full" onClick={() => onDone(gradedResult(firstScore!, step.pairs.length, hints, step.final))}>
            {t.continueBtn}
          </GameButton>
        ) : finalLocked && checked ? (
          <GameButton variant="gold" className="w-full" onClick={() => onDone(gradedResult(firstScore!, step.pairs.length, hints, step.final))}>
            {t.showResult}
          </GameButton>
        ) : (
          <GameButton className="w-full" disabled={!allPlaced} onClick={check}>
            {t.checkMatch}
          </GameButton>
        )}
        {checked && !solved && <p className="text-center text-sm text-destructive">{fmt(t.matchWrong, { c: correctCount, t: step.pairs.length })}</p>}
        {checked && !solved && (step.explain ?? step.hints?.[0]) && (
          <div className="rounded-xl border border-gold/40 bg-gold/5 p-3 text-sm leading-relaxed">
            <span className="font-bold text-gold">{t.whyWrong}: </span>{step.explain ?? step.hints[0]}
          </div>
        )}
      </div>
    </div>
  );
}
