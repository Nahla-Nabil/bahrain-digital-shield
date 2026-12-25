import type { Difficulty } from "./progress";
import type { StepResult } from "./types";

export const XP_PER_CORRECT = 20;
/** Protection shields (درع الصقر) available per mission — one spent per hint. */
export const MAX_SHIELDS = 5;
export const MISSION_BONUS = 100;
/** minimum share of correct actions across a mission */
export const MISSION_MASTERY_MIN = 0.6;
/** share required in a final scenario / matching / sequencing challenge */
export const FINAL_THRESHOLD = 0.8;
/** wrong clicks tolerated in a final detection challenge */
export const FINAL_MAX_WRONG = 1;

/** What each difficulty level changes. The first hints of a mission are free, the rest cost XP. */
export const DIFFICULTY: Record<Difficulty, { shieldsOnWrong: number; freeHints: number; hintPenalty: number; xpBoost: number }> = {
  standard: { shieldsOnWrong: 0, freeHints: 3, hintPenalty: 5, xpBoost: 1 },
  advanced: { shieldsOnWrong: 1, freeHints: 1, hintPenalty: 5, xpBoost: 1.25 },
  expert: { shieldsOnWrong: 2, freeHints: 0, hintPenalty: 10, xpBoost: 1.5 },
};
/** XP the next hint costs, after `used` hints in this mission */
export const hintCost = (d: Difficulty, used: number) => (used < DIFFICULTY[d].freeHints ? 0 : DIFFICULTY[d].hintPenalty);

export const RANKS = [
  { rank: 1, name: "صقر مبتدئ" },
  { rank: 2, name: "صقر واعٍ" },
  { rank: 3, name: "صقر يقظ" },
  { rank: 4, name: "صقر حارس" },
  { rank: 5, name: "صقر التقنية" },
] as const;

export function rankFor(completedCount: number): number {
  return Math.min(5, 1 + completedCount);
}

/** detection-type steps (phishing clues, office hazards) */
export function detectionResult(found: number, required: number, wrong: number, hints: number, final?: boolean): StepResult {
  const total = required + wrong;
  const allFound = found >= required;
  const passed = final ? allFound && wrong <= FINAL_MAX_WRONG : allFound;
  return { correct: found, total: Math.max(total, 1), hints, passed };
}

/** graded steps (matching, scenarios, sequencing) */
export function gradedResult(correct: number, total: number, hints: number, final?: boolean): StepResult {
  const share = total ? correct / total : 0;
  return { correct, total, hints, passed: final ? share >= FINAL_THRESHOLD : true };
}

export function missionOutcome(results: StepResult[], difficulty: Difficulty = "standard") {
  const correct = results.reduce((a, r) => a + r.correct, 0);
  const total = results.reduce((a, r) => a + r.total, 0);
  const hints = results.reduce((a, r) => a + r.hints, 0);
  const mastery = total ? correct / total : 0;
  const finalPassed = results.length > 0 && results[results.length - 1]!.passed;
  const passed = finalPassed && mastery >= MISSION_MASTERY_MIN;
  const rule = DIFFICULTY[difficulty];
  const earned = Math.round((correct * XP_PER_CORRECT + (passed ? MISSION_BONUS : 0)) * rule.xpBoost);
  const xp = Math.max(0, earned - Math.max(0, hints - rule.freeHints) * rule.hintPenalty);
  return { correct, total, hints, mastery, finalPassed, passed, xp };
}
