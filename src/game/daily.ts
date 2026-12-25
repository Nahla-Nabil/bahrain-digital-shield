// Daily challenge rules: one question per day, points, and a consecutive-days streak.
export interface DailyState { last: string | null; streak: number; best: number; lastCorrect: boolean | null }
export const emptyDaily = (): DailyState => ({ last: null, streak: 0, best: 0, lastCorrect: null });

export const DAILY_XP_CORRECT = 15;
export const DAILY_XP_TRY = 5;

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = a.split("-").map(Number); const [y2, m2, d2] = b.split("-").map(Number);
  return Math.round((Date.UTC(y2!, m2! - 1, d2!) - Date.UTC(y1!, m1! - 1, d1!)) / 86400000);
}
export const playedToday = (s: DailyState, today: string) => s.last === today;
/** Streak still shown today: alive if played today or yesterday. */
export function currentStreak(s: DailyState, today: string): number {
  if (!s.last) return 0;
  const gap = daysBetween(s.last, today);
  return gap <= 1 ? s.streak : 0;
}
/** Records today's answer. Returns null if already played today. */
export function playDaily(s: DailyState, today: string, correct: boolean): { state: DailyState; xp: number } | null {
  if (s.last === today) return null;
  const streak = s.last && daysBetween(s.last, today) === 1 ? s.streak + 1 : 1;
  return { state: { last: today, streak, best: Math.max(s.best, streak), lastCorrect: correct }, xp: correct ? DAILY_XP_CORRECT : DAILY_XP_TRY };
}
export function parseDaily(d: unknown): DailyState {
  const o = (d && typeof d === "object" ? d : {}) as { last?: unknown; streak?: unknown; best?: unknown; lastCorrect?: unknown };
  const n = (v: unknown) => (typeof v === "number" && v >= 0 ? Math.floor(v) : 0);
  return {
    last: typeof o.last === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.last) ? o.last : null,
    streak: n(o.streak), best: n(o.best),
    lastCorrect: typeof o.lastCorrect === "boolean" ? o.lastCorrect : null,
  };
}

export interface DailyQ { q: { ar: string; en: string }; options: { ar: string; en: string }[]; answer: number; why: { ar: string; en: string } }
// sample questions
export const DAILY_QUESTIONS: DailyQ[] = [
  { q: { ar: "وصلتك رسالة تطلب كلمة مرورك «للتحقق». ماذا تفعل؟", en: "A message asks for your password “to verify”. What do you do?" },
    options: [{ ar: "أرسلها بسرعة", en: "Send it quickly" }, { ar: "لا أرسلها وأبلغ قسم التقنية", en: "Don't send it; report to IT" }, { ar: "أرسل نصفها فقط", en: "Send only half" }],
    answer: 1, why: { ar: "لا أحد يحتاج كلمة مرورك، ولا حتى قسم التقنية.", en: "Nobody needs your password, not even IT." } },
  { q: { ar: "أيّ كلمة مرور أقوى؟", en: "Which password is stronger?" },
    options: [{ ar: "123456", en: "123456" }, { ar: "Bahrain2024", en: "Bahrain2024" }, { ar: "جملة طويلة مثل: صقر#يحمي-البحرين!7", en: "A long phrase like: Falcon#guards-Bahrain!7" }],
    answer: 2, why: { ar: "الجمل الطويلة مع رموز أصعب بكثير في الاختراق.", en: "Long phrases with symbols are much harder to crack." } },
  { q: { ar: "وجدت ذاكرة USB في موقف السيارات. ما الصحيح؟", en: "You found a USB stick in the car park. What's right?" },
    options: [{ ar: "أوصلها بجهازي لأعرف صاحبها", en: "Plug it in to find the owner" }, { ar: "أسلّمها لقسم التقنية دون توصيلها", en: "Hand it to IT without plugging it in" }, { ar: "أعطيها لزميل", en: "Give it to a colleague" }],
    answer: 1, why: { ar: "قد تحمل برامج خبيثة تعمل فور توصيلها.", en: "It may carry malware that runs when plugged in." } },
];

/** Same question for everyone on the same day. */
export function questionFor(today: string): DailyQ {
  const [y, m, d] = today.split("-").map(Number);
  const idx = Math.floor(Date.UTC(y!, m! - 1, d!) / 86400000) % DAILY_QUESTIONS.length;
  return DAILY_QUESTIONS[idx]!;
}
