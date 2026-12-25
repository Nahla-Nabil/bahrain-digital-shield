import { emptyAssessment, parseAssessment, type AssessmentState } from "./assessment";
import { emptyDaily, parseDaily, type DailyState } from "./daily";
import type { Competency, InterviewState } from "./interview";
import { emptyInterview } from "./interview";
import type { SkillId } from "./types";

export type Difficulty = "standard" | "advanced" | "expert";

export interface Progress {
  version: 1;
  completed: number[];
  xp: number;
  /** best mastery (0..1) per mission id */
  best: Record<number, number>;
  skills: Partial<Record<SkillId, number>>;
  achievements: string[];
  onboarded: boolean;
  muted: boolean;
  profile: { name: string; dept: string } | null;
  tipsRead: string[];
  lang: "ar" | "en";
  theme: "dark" | "light";
  bigText: boolean;
  readAloud: boolean;
  daily: DailyState;
  assessment: AssessmentState;
  challenges: { played: number; correct: number };
  /** Interactive Falcon Interview state (replaces the legacy pre-test). */
  interview: InterviewState;
  /** Chosen voice track (null = voice off) */
  voice: "ar-bh" | "ar-msa" | "en" | null;
  /** Selected difficulty for the next missions */
  difficulty: Difficulty;
}

const KEY = "cyber-falcon-progress-v1";

export const emptyProgress = (): Progress => ({
  version: 1,
  completed: [],
  xp: 0,
  best: {},
  skills: {},
  achievements: [],
  onboarded: false,
  muted: false,
  profile: null,
  tipsRead: [],
  lang: "ar",
  theme: "light",
  bigText: false,
  readAloud: false,
  daily: emptyDaily(),
  assessment: emptyAssessment(),
  challenges: { played: 0, correct: 0 },
  interview: emptyInterview(),
  voice: null,
  difficulty: "standard",
});

/** Parses stored progress defensively; malformed data falls back to a fresh save. */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  try {
    const d = JSON.parse(raw);
    if (!d || typeof d !== "object" || d.version !== 1) return emptyProgress();
    const base = emptyProgress();
    const completed = Array.isArray(d.completed)
      ? [...new Set<number>(d.completed.filter((n: unknown) => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 5))]
      : [];
    const interview = parseInterview(d.interview);
    // a mission only counts if it could have been played: the one before it is done, or the
    // Falcon Interview placed the player at (or past) it
    const start = interview.done ? interview.startAtStage ?? 1 : 1;
    const valid: number[] = [];
    for (let i = 1; i <= 5; i++) if (completed.includes(i) && (i <= start || valid.includes(i - 1))) valid.push(i);
    return {
      ...base,
      completed: valid,
      xp: typeof d.xp === "number" && d.xp >= 0 ? Math.floor(d.xp) : 0,
      best: d.best && typeof d.best === "object" ? d.best : {},
      skills: d.skills && typeof d.skills === "object" ? d.skills : {},
      achievements: Array.isArray(d.achievements) ? d.achievements.filter((a: unknown) => typeof a === "string") : [],
      onboarded: !!d.onboarded,
      muted: !!d.muted,
      profile:
        d.profile && typeof d.profile.name === "string" && d.profile.name.trim()
          ? { name: String(d.profile.name).slice(0, 40), dept: typeof d.profile.dept === "string" ? d.profile.dept.slice(0, 60) : "" }
          : null,
      tipsRead: Array.isArray(d.tipsRead) ? d.tipsRead.filter((a: unknown) => typeof a === "string") : [],
      lang: d.lang === "en" ? "en" : "ar",
      theme: d.theme === "light" ? "light" : "dark",
      bigText: !!d.bigText,
      readAloud: !!d.readAloud,
      daily: parseDaily(d.daily),
      assessment: parseAssessment(d.assessment),
      challenges: {
        played: typeof d.challenges?.played === "number" && d.challenges.played >= 0 ? Math.floor(d.challenges.played) : 0,
        correct: typeof d.challenges?.correct === "number" && d.challenges.correct >= 0 ? Math.floor(d.challenges.correct) : 0,
      },
      interview,
      voice: d.voice === "ar-bh" || d.voice === "ar-msa" || d.voice === "en" ? d.voice : null,
      difficulty: d.difficulty === "advanced" || d.difficulty === "expert" ? d.difficulty : "standard",
    };
  } catch {
    return emptyProgress();
  }
}

export function loadProgress(): Progress {
  try {
    return parseProgress(window.localStorage.getItem(KEY));
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable: progress stays in memory */
  }
}

export function clearProgress() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export const isUnlocked = (p: Progress, id: number) =>
  id === 1 || p.completed.includes(id - 1) || (p.interview.done && (p.interview.startAtStage ?? 1) >= id);

/**
 * The mission the player should play next: from the interview's recommended start onward,
 * then any earlier ones left. null when all five are done.
 */
export const nextMission = (p: Progress): number | null => {
  const start = p.interview.done ? p.interview.startAtStage ?? 1 : 1;
  const order = [1, 2, 3, 4, 5].sort((a, b) => Number(a < start) - Number(b < start) || a - b);
  return order.find((id) => !p.completed.includes(id)) ?? null;
};

function parseInterview(d: unknown): InterviewState {
  const base = emptyInterview();
  if (!d || typeof d !== "object") return base;
  const o = d as {
    answered?: unknown;
    scores?: unknown;
    trail?: unknown;
    pendingFollowUp?: unknown;
    done?: unknown;
    startAtStage?: unknown;
  };
  const answered = Array.isArray(o.answered)
    ? (o.answered as Array<{ id?: unknown; choice?: unknown; score?: unknown }>).flatMap((a) =>
        typeof a?.id === "string" && typeof a.choice === "number" && typeof a.score === "number"
          ? [{ id: a.id.slice(0, 40), choice: a.choice | 0, score: Math.max(0, Math.min(1, a.score)) as 0 | 0.5 | 1 }]
          : [],
      )
    : [];
  const scores: Record<Competency, number> = { ...base.scores };
  if (o.scores && typeof o.scores === "object") {
    for (const k of Object.keys(scores) as Competency[]) {
      const v = (o.scores as Record<string, unknown>)[k];
      if (typeof v === "number" && v >= 0 && v <= 1) scores[k] = v;
    }
  }
  const next: InterviewState = {
    answered,
    scores,
    trail: Array.isArray(o.trail) ? (o.trail.filter((t) => typeof t === "string") as string[]).slice(0, 40) : [],
    pendingFollowUp: typeof o.pendingFollowUp === "string" ? o.pendingFollowUp : null,
    done: !!o.done,
  };
  if (typeof o.startAtStage === "number" && o.startAtStage >= 1 && o.startAtStage <= 5) {
    next.startAtStage = Math.floor(o.startAtStage);
  }
  return next;
}
