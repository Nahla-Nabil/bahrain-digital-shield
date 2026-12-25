// Optional awareness test taken before and after training; measures improvement.
export interface AssessmentState { pre: number | null; post: number | null; preDate: string | null; postDate: string | null }
export const emptyAssessment = (): AssessmentState => ({ pre: null, post: null, preDate: null, postDate: null });

/** Percent score, rounded. */
export const scorePercent = (correct: number, total: number) => (total > 0 ? Math.round((correct / total) * 100) : 0);
/** After-test opens once the before-test is done and all five missions are complete. */
export const canTakePost = (a: AssessmentState, completedMissions: number) => a.pre !== null && completedMissions >= 5;
/** Improvement in percentage points (after − before); null until both tests exist. */
export const improvement = (a: AssessmentState) => (a.pre !== null && a.post !== null ? a.post - a.pre : null);

export function parseAssessment(d: unknown): AssessmentState {
  const o = (d && typeof d === "object" ? d : {}) as { pre?: unknown; post?: unknown; preDate?: unknown; postDate?: unknown };
  const pct = (v: unknown) => (typeof v === "number" && v >= 0 && v <= 100 ? Math.round(v) : null);
  const str = (v: unknown) => (typeof v === "string" ? v.slice(0, 30) : null);
  return { pre: pct(o.pre), post: pct(o.post), preDate: str(o.preDate), postDate: str(o.postDate) };
}

type T = { ar: string; en: string };
export interface AQ { q: T; options: T[]; answer: number }
// sample questions
export const ASSESSMENT: AQ[] = [
  { q: { ar: "ما أوضح علامة على رسالة تصيّد؟", en: "What is the clearest sign of a phishing email?" }, options: [{ ar: "شعار الجهة", en: "The organisation's logo" }, { ar: "طلب عاجل لبيانات الدخول مع رابط غريب", en: "An urgent request for login details with an odd link" }, { ar: "تحية رسمية", en: "A formal greeting" }], answer: 1 },
  { q: { ar: "أفضل طريقة لحفظ كلمات المرور؟", en: "Best way to keep passwords?" }, options: [{ ar: "ورقة على الشاشة", en: "A note on the screen" }, { ar: "نفس الكلمة لكل الحسابات", en: "Same password everywhere" }, { ar: "كلمة مختلفة وقوية لكل حساب", en: "A different strong password for each account" }], answer: 2 },
];
