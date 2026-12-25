import type { StepResult } from "@/game/types";

export interface ProgressSignal {
  found: number;
  required: number;
  wrong: number;
  last: "correct" | "wrong" | null;
}

export interface GameProps<S> {
  step: S;
  hints: number;
  /** Incremented each time the player activates a Falcon Shield to solve an item. */
  solveTick?: number;
  onProgress: (p: ProgressSignal) => void;
  onDone: (r: StepResult) => void;
}

/**
 * Deterministic (seeded) Fisher–Yates shuffle. Same seed → same order, so option
 * order is stable within a session yet no longer positionally predictable
 * (used to stop the correct answer always sitting first). Pure, no React.
 */
export function seededShuffle<T>(a: T[], seed: number): T[] {
  const r = [...a];
  let s = seed || 1;
  for (let i = r.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

/** Stable numeric seed derived from a string (e.g. a step/item id). */
export function seedFrom(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 233280;
  return h + 1;
}
