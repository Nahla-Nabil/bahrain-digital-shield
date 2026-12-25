import type { Progress } from "./progress";

export type Screen =
  | { s: "title" }
  | { s: "briefing" }
  | { s: "choice" }
  | { s: "interview" }
  | { s: "interviewText" }
  | { s: "map" }
  | { s: "profile"; cert?: boolean }
  | { s: "library" }
  | { s: "guide" }
  | { s: "docs" }
  | { s: "admin" }
  | { s: "ask" }
  | { s: "challenge" }
  | { s: "mission"; id: number }
  | { s: "reward"; id: number; xp: number; mastery: number; oldRank: number };

/** Reading and asking are open to everyone. Whatever saves progress belongs to a signed-in player. */
const OPEN: Screen["s"][] = ["title", "library", "guide", "docs", "ask", "admin"];
export const needsAccount = (s: Screen["s"]) => !OPEN.includes(s);

/** Steps the player passes through. The browser's back button never returns into the middle of one. */
const PASSING: Screen["s"][] = ["briefing", "choice", "interview", "interviewText", "mission", "reward"];
export const isPassing = (s: Screen["s"]) => PASSING.includes(s);

/** Has this player begun? A guest never has, so the home page offers them "start" and not "continue". */
export const hasStarted = (p: Progress) =>
  !!p.profile && (p.onboarded || p.completed.length > 0 || p.xp > 0 || p.interview.done || p.interview.answered.length > 0);

/** Where the adventure goes on: welcome, then how to begin, then the map. */
export function playScreen(p: Progress): Screen {
  if (p.interview.done || p.completed.length > 0) return { s: "map" };
  if (!p.onboarded) return { s: "briefing" };
  return { s: p.interview.answered.length ? "interview" : "choice" };
}

/**
 * The one gate every link goes through. null means "sign in first". The map waits until the player has been
 * welcomed and has chosen how to begin.
 */
export function openScreen(to: Screen, p: Progress): Screen | null {
  if (!needsAccount(to.s)) return to;
  if (!p.profile) return null;
  return to.s === "map" ? playScreen(p) : to;
}

/** What the back button shows for an entry of the browser's history. */
export function backScreen(to: Screen | undefined, p: Progress): Screen {
  if (!to) return { s: "title" };
  return openScreen(isPassing(to.s) ? { s: "map" } : to, p) ?? { s: "title" };
}
