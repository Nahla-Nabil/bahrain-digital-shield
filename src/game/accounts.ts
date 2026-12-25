import { clearProgress, emptyProgress, parseProgress, type Progress } from "./progress";

/**
 * Players on this device. There is no password and no server: signing in means choosing a name, and each
 * name keeps its own progress in localStorage. Signing out puts the progress away and leaves a clean game.
 */
const KEY = "cyber-falcon-accounts-v1";
const MAX = 12;

type Stored = { at: number; progress: unknown };
export interface Account { name: string; dept: string; xp: number; completed: number }

const idOf = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

function read(): Record<string, Stored> {
  try {
    const d: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    if (!d || typeof d !== "object" || Array.isArray(d)) return {};
    return Object.fromEntries(Object.entries(d as Record<string, Stored>).filter(([, v]) => v && typeof v === "object" && typeof v.at === "number"));
  } catch {
    return {};
  }
}

function write(all: Record<string, Stored>) {
  const newest = Object.entries(all).sort((a, b) => b[1].at - a[1].at).slice(0, MAX);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(newest)));
  } catch {
    /* storage unavailable: the current game still works */
  }
}

/** Language, theme and sound belong to the device, not to the player. */
const settings = (p: Progress) => ({ lang: p.lang, theme: p.theme, muted: p.muted, bigText: p.bigText, readAloud: p.readAloud });

export function findAccount(name: string): Progress | null {
  const s = read()[idOf(name)];
  const p = s ? parseProgress(JSON.stringify(s.progress)) : null;
  return p?.profile ? p : null;
}

export function listAccounts(): Account[] {
  return Object.values(read())
    .sort((a, b) => b.at - a.at)
    .flatMap((s) => {
      const p = parseProgress(JSON.stringify(s.progress));
      return p.profile ? [{ ...p.profile, xp: p.xp, completed: p.completed.length }] : [];
    });
}

export function forgetAccount(name: string) {
  const all = read();
  delete all[idOf(name)];
  write(all);
}

/** Changes the player's own name. null when another player on this device already uses it. */
export function rename(p: Progress, profile: { name: string; dept: string }): Progress | null {
  if (p.profile && idOf(p.profile.name) !== idOf(profile.name)) {
    if (findAccount(profile.name)) return null;
    forgetAccount(p.profile.name); // its saved copy moves along with the new name
  }
  return { ...p, profile };
}

function putAway(p: Progress, at = Date.now()) {
  if (p.profile) write({ ...read(), [idOf(p.profile.name)]: { at, progress: p } });
}

/** Saves this player's progress under the name and returns a clean game. */
export function signOut(p: Progress): Progress {
  putAway(p);
  clearProgress();
  return { ...emptyProgress(), ...settings(p) };
}

/**
 * Signs a name in. A known name gets its progress back, unless `fresh` asks for a new start. A new name keeps
 * what a guest has already played.
 */
export function signIn(p: Progress, profile: { name: string; dept: string }, fresh = false): Progress {
  const saved = fresh ? null : findAccount(profile.name);
  if (p.profile && idOf(p.profile.name) !== idOf(profile.name)) putAway(p);
  if (saved) return { ...saved, ...settings(p), profile: { name: saved.profile!.name, dept: profile.dept || saved.profile!.dept } };
  const base = p.profile || fresh ? { ...emptyProgress(), ...settings(p) } : p;
  return { ...base, profile };
}
