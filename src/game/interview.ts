// Interactive Falcon Interview: a branching conversation that assesses five cybersecurity competencies through realistic
// workplace scenarios. Pure logic, no React.

import type { SkillId } from "./types";

/** The five competencies the interview measures. */
export type Competency = "phishing" | "info_protect" | "access_mgmt" | "incident_response" | "social_eng";

export const COMPETENCY_LABELS: Record<Competency, { ar: string; en: string }> = {
  phishing: { ar: "كشف التهديدات", en: "Threat Detection" },
  info_protect: { ar: "حماية المعلومات", en: "Information Protection" },
  access_mgmt: { ar: "الهوية والوصول", en: "Identity & Access" },
  incident_response: { ar: "الاستجابة للحوادث", en: "Incident Response" },
  social_eng: { ar: "الهندسة الاجتماعية", en: "Social Engineering" },
};

/** Maps interview competencies to in-game mission skill IDs for the stage recommendation. */
const COMP_TO_STAGE: Record<Competency, number> = {
  phishing: 1,
  info_protect: 2,
  access_mgmt: 3,
  social_eng: 4,
  incident_response: 5,
};

export interface T { ar: string; en: string }

export interface Choice {
  /** Short label shown on the button */
  text: T;
  /** 1 = correct, 0.5 = partial, 0 = wrong */
  score: 0 | 0.5 | 1;
  /** The falcon's reaction (coaching-style) */
  feedback: T;
  /** Optional follow-up scenario when the player gets it wrong */
  followUpId?: string;
}

export interface Scenario {
  id: string;
  competency: Competency;
  /** The Falcon's opening line (sets the scene) */
  speaker: "falcon";
  prompt: T;
  /** Optional scene chip shown above the bubble ("رسالة واتساب", "بريد وارد"...) */
  context?: T;
  choices: Choice[];
  /** Only shown after at least one wrong answer (hint button) */
  hint: T;
}

/** Sample situations: the full game has more. Branching happens via `followUpId`. */
export const SCENARIOS: Scenario[] = [
  {
    id: "mfa-roaming",
    competency: "access_mgmt",
    speaker: "falcon",
    context: { ar: "إشعارات دخول متتالية غير متوقعة", en: "Repeated unexpected login push notifications" },
    prompt: {
      ar: "وصلتك أكثر من عشرين إشعار موافقة متتالية على تطبيق المصادقة (MFA) دون أن تحاول الدخول، وتلتها رسالة تزعم وجود عطل وتطلب الضغط على «موافقة» لإيقاف الإشعارات. كيف تتصرف؟",
      en: "You receive over twenty consecutive MFA approval prompts without trying to log in, followed by a message claiming a system glitch and asking you to tap 'Approve' to stop them. What do you do?",
    },
    choices: [
      {
        text: { ar: "أرفض الإشعارات، وأبلغ فريق الأمن، وأغير كلمة مروري", en: "Deny the prompts, report to security, and change my password" },
        score: 1,
        feedback: {
          ar: "تصرف بطولي ومثالي! هذا هجوم إرهاق المصادقة (MFA Fatigue). وصول الإشعارات يعني أن المهاجم يملك كلمة مرورك بالفعل ويحاول إجبارك على التنازل.",
          en: "Heroic and textbook response! This is MFA fatigue bombing. Receiving prompts means the attacker already has your password and is trying to wear you down.",
        },
      },
      {
        text: { ar: "أضغط «موافقة» لإنهاء الإزعاج وإسكات الإشعارات المتتالية", en: "Tap 'Approve' to stop the annoying notifications" },
        score: 0,
        feedback: {
          ar: "كارثة أمنية! الضغط على موافقة يمنح المهاجم وصولاً كاملاً وفورياً إلى حسابك وشبكة عملك.",
          en: "Critical failure! Tapping approve grants the attacker immediate, full access into your account and network.",
        },
      },
      {
        text: { ar: "أكتم إشعارات الهاتف وأتجاهل الأمر حتى الصباح", en: "Mute phone notifications and ignore it until morning" },
        score: 0.5,
        feedback: {
          ar: "التجاهل لا يكفي؛ كلمة مرورك مخترقة الآن بالفعل، والمهاجم سيواصل المحاولة ما لم تبلغ فريق الأمن لتجميد الجلسة وتغييرها.",
          en: "Ignoring isn't enough; your password is compromised right now. Security must be alerted immediately to terminate active sessions.",
        },
      },
      {
        text: { ar: "أعطي رمز التحقق لفريق الأمن حتى يفحصوا المشكلة بسرعة", en: "Share the MFA code with the security team so they can diagnose the issue" },
        score: 0,
        feedback: {
          ar: "فخ هندسة اجتماعية صريح! فريق الأمن لا يطلب رمز MFA أبداً مهما كان الموقف. من يطلبه مهاجم ينتحل صفتهم. الطريقة الوحيدة الآمنة هي الاتصال بأمن المعلومات عبر الرقم الرسمي في الدليل.",
          en: "Textbook social engineering! Security teams never request your MFA code under any pretext. Anyone asking is impersonating them. Only call the official directory number.",
        },
      },
    ],
    hint: {
      ar: "أي إشعار تحقق لم تطلبه بنفسك هو مؤشر مؤكد على أن كلمة مرورك قد كُشفت للمهاجم.",
      en: "Any MFA prompt you did not trigger is proof that your credentials are compromised.",
    },
  },
  {
    id: "wa-boss-code",
    competency: "social_eng",
    speaker: "falcon",
    context: { ar: "اتصال هاتفي عاجل منسوب لمسؤول رفيع", en: "Urgent call mimicking a senior official" },
    prompt: {
      ar: "تلقيت اتصالاً هاتفياً عاجلاً بصوت يطابق تماماً نبرة المدير العام، يطلب منك إرسال كشوفات موظفين سرية فوراً إلى بريد خارجي بدعوى اجتماع رقابي طارئ، ويمنعك من تأخيره. كيف تتصرف؟",
      en: "You receive an urgent phone call sounding identical to the general director, demanding that you immediately email confidential staff evaluations to an external address for an emergency audit. What do you do?",
    },
    choices: [
      {
        text: { ar: "أنفذ الطلب فوراً لأنني ميزت نبرة صوته بنفسي ولا أستطيع تأخيره", en: "Comply immediately because I recognized his voice and cannot delay him" },
        score: 0,
        feedback: {
          ar: "وقعت في فخ التزييف الصوتي (Deepfake Voice)! تقنيات الذكاء الاصطناعي تستنسخ النبرات بدقة؛ الصوت وحده لم يعد دليلاً كافياً إطلاقاً.",
          en: "Trapped by deepfake audio! Generative AI clones voices with chilling accuracy; pitch alone is never proof of identity.",
        },
        followUpId: "wa-boss-code-f1",
      },
      {
        text: { ar: "أعتذر بلباقة وأتحقق بالاتصال على تحويلته الداخلية المعتمدة", en: "Politely decline and call back on his official internal extension" },
        score: 1,
        feedback: {
          ar: "حس أمني رفيع واستثنائي! التحقق المستقل خارج المكالمة عبر القنوات الرسمية الداخلية هو خط الدفاع الحاسم ضد التزييف الصوتي (Vishing).",
          en: "Exceptional security discipline! Out-of-band verification through internal directory lines is the gold standard against vishing.",
        },
      },
      {
        text: { ar: "أطلب منه إرسال تأكيد خطي سريع عبر رسالة واتساب عادية", en: "Ask him to send confirmation via regular WhatsApp" },
        score: 0.5,
        feedback: {
          ar: "غير كافٍ؛ فالمهاجم قد ينتحل حسابات خارجية أيضاً. اعتمد فقط على الهاتف الداخلي الرسمي الموثق في دليل الجهة.",
          en: "Insufficient; adversaries easily spoof external messaging accounts. Rely solely on internal enterprise directories.",
        },
      },
      {
        text: { ar: "أطلب منه إبقاء المكالمة مفتوحة وأتصل بزميل يتأكد من هويته", en: "Keep him on the line and ask a colleague to verify his identity" },
        score: 0.5,
        feedback: {
          ar: "أفضل من التنفيذ المباشر، لكن التزييف الصوتي قادر على الحديث مع أي شخص طوال المكالمة. المعيار هو إنهاء المكالمة والتحقق من التحويلة الرسمية في دليل الجهة.",
          en: "Better than complying, but a deepfake can keep talking to anyone throughout the call. The standard is to hang up and verify via the official directory extension.",
        },
      },
    ],
    hint: {
      ar: "نبرة الصوت المألوفة لا تلغي أبداً بروتوكول التحقق المستقل عبر القنوات الداخلية المعتمدة.",
      en: "A familiar voice never waives the requirement for out-of-band internal verification.",
    },
  },
  {
    id: "wa-boss-code-f1",
    competency: "social_eng",
    speaker: "falcon",
    prompt: {
      ar: "لو اكتشفت لاحقاً أن زميلاً في قسمك وقع ضحية لهذا الاتصال وأرسل الملف الحساس، فما هو الإجراء الفوري الواجب اتخاذه؟",
      en: "If you discover a teammate fell victim to such an impersonation call and sent the file, what is the immediate action?",
    },
    choices: [
      {
        text: { ar: "إبلاغ مركز عمليات الأمن (SOC) فوراً لاحتواء التسريب", en: "Report to the SOC immediately to contain the leak" },
        score: 1,
        feedback: { ar: "بالضبط! السرعة في تصعيد الحادثة تمكن الفريق الأمني من تتبع مسار الوثائق المسربة ومحاصرة نطاق الضرر.", en: "Exactly! Immediate escalation allows security analysts to trace exfiltrated records and contain the blast radius." },
      },
      {
        text: { ar: "مراسلة البريد الخارجي المستلم ومطالبته بحذف الوثيقة وعدم فتحها", en: "Email the external recipient asking them to delete the file" },
        score: 0,
        feedback: {
          ar: "تصرف عقيم؛ المهاجم لن يحذف المسروقات، وأي تأخير في إخطار الأمن السيبراني يفاقم الأزمة ويهدد سرية العمل.",
          en: "Futile action; adversaries do not honor deletion requests, and delaying SecOps escalates the compromise.",
        },
      },
    ],
    hint: {
      ar: "عند وقوع تسريب بيانات، التصعيد الفوري لمركز الأمن (SOC) هو الخطوة الوحيدة التي تحد من الضرر.",
      en: "When exfiltration occurs, immediate escalation to the SOC is the only action that limits exposure.",
    },
  },
];

// Build an index for O(1) follow-up lookups.
const BY_ID = new Map(SCENARIOS.map((s) => [s.id, s]));

/** Default order of the main situations. */
const MAIN_ORDER = [
  "mfa-roaming", // access_mgmt
  "wa-boss-code", // social_eng
];

export interface InterviewState {
  /** Scenario IDs the player has answered, in order. */
  answered: Array<{ id: string; choice: number; score: number }>;
  /** Per-competency score 0..1 (average of answered scenarios for that competency). */
  scores: Record<Competency, number>;
  /** Scenarios played so far, in order. */
  trail: string[];
  /** The current pending follow-up scenario id, if any. */
  pendingFollowUp: string | null;
  done: boolean;
  /** Stage the profile recommended the player start at (1..5). Undefined until done. */
  startAtStage?: number;
}

export const emptyInterview = (): InterviewState => ({
  answered: [],
  scores: { phishing: 0, info_protect: 0, access_mgmt: 0, incident_response: 0, social_eng: 0 },
  trail: [],
  pendingFollowUp: null,
  done: false,
});

export function nextScenarioId(state: InterviewState): string | null {
  if (state.pendingFollowUp) return state.pendingFollowUp;
  // next unanswered from MAIN_ORDER
  const seen = new Set(state.answered.map((a) => a.id));
  for (const id of MAIN_ORDER) if (!seen.has(id)) return id;
  return null;
}

export function getScenario(id: string): Scenario | undefined {
  return BY_ID.get(id);
}

/** Record an answer, advance state, compute new scores. */
export function record(state: InterviewState, scenarioId: string, choiceIndex: number): InterviewState {
  const s = getScenario(scenarioId);
  if (!s) return state;
  const choice = s.choices[choiceIndex];
  if (!choice) return state;
  const answered = [...state.answered, { id: scenarioId, choice: choiceIndex, score: choice.score }];
  // Recompute competency averages
  const sums: Record<Competency, { n: number; s: number }> = {
    phishing: { n: 0, s: 0 },
    info_protect: { n: 0, s: 0 },
    access_mgmt: { n: 0, s: 0 },
    incident_response: { n: 0, s: 0 },
    social_eng: { n: 0, s: 0 },
  };
  for (const a of answered) {
    const sc = getScenario(a.id);
    if (!sc) continue;
    sums[sc.competency].n += 1;
    sums[sc.competency].s += a.score;
  }
  const scores = (Object.keys(sums) as Competency[]).reduce((acc, k) => {
    acc[k] = sums[k].n ? sums[k].s / sums[k].n : 0;
    return acc;
  }, {} as Record<Competency, number>);

  const followUp = choice.followUpId && !state.answered.some((a) => a.id === choice.followUpId) ? choice.followUpId : null;
  const next = { ...state, answered, scores, pendingFollowUp: followUp };
  // Done after MAIN_ORDER exhausted and no pending follow-up
  if (!followUp) {
    const seen = new Set(answered.map((a) => a.id));
    const stillToAnswer = MAIN_ORDER.some((id) => !seen.has(id));
    next.done = !stillToAnswer;
  }
  return next;
}

/** Overall percent (0..100) across all answered scenarios. */
export function overallPercent(state: InterviewState): number {
  const n = state.answered.length;
  if (!n) return 0;
  const s = state.answered.reduce((a, b) => a + b.score, 0);
  return Math.round((s / n) * 100);
}

/** Final awareness profile: ranked strengths + gaps + recommended starting stage. */
export interface Profile {
  overall: number;
  strongest: Competency[];
  weakest: Competency[];
  recommendedStage: number;
  startAtStage: number;
  summary: T;
}

export function buildProfile(state: InterviewState): Profile {
  const overall = overallPercent(state);
  const entries = (Object.entries(state.scores) as [Competency, number][]).filter(([, v]) => v > 0);
  const sorted = entries.sort((a, b) => b[1] - a[1]);
  const strongest = sorted.slice(0, 2).map(([k]) => k);
  const weakest = sorted.slice(-2).map(([k]) => k);
  // Recommend starting at the weakest competency's mapped stage; but allow earlier
  // revision by setting startAtStage to that stage, with earlier stages still unlocked.
  const weakestComp = weakest[0] ?? "phishing";
  const recommendedStage = COMP_TO_STAGE[weakestComp];
  const startAtStage = overall >= 85 ? Math.min(5, recommendedStage) : overall >= 60 ? Math.max(1, recommendedStage - 1) : 1;
  const summary: T =
    overall >= 85
      ? { ar: "وعيك الأمني متقدم وممتاز! يمكنك الانطلاق بثقة لتجاوز أعلى التحديات ومراجعة الأساسيات لاحقاً.", en: "Your awareness is advanced. Start at a higher stage and revisit basics later." }
      : overall >= 60
        ? { ar: "لديك أساس أمني جيد جداً، مع بعض النقاط الهامة التي سنعززها معاً لتصل إلى الإتقان الكامل.", en: "Solid base, but a few topics need more focus." }
        : { ar: "مغامرتك الشيقة تبدأ من المحطة الأولى؛ معاً خطوة بخطوة سنبني درعك الرقمي الأقوى!", en: "Your adventure starts from the beginning — we'll build it step by step." };
  return { overall, strongest, weakest, recommendedStage, startAtStage, summary };
}

/** Converts a competency score to a one-line strength/gap feedback. */
export function competencyNote(c: Competency, score: number): T {
  const strong = score >= 0.75;
  const ok = score >= 0.5;
  const labels = COMPETENCY_LABELS[c];
  if (strong) return { ar: `${labels.ar}: ممتاز`, en: `${labels.en}: Excellent` };
  if (ok) return { ar: `${labels.ar}: جيد مع فرصة تحسين`, en: `${labels.en}: Good, room to improve` };
  return { ar: `${labels.ar}: يحتاج تركيز`, en: `${labels.en}: Needs focus` };
}

// Expose the main order length for progress indicator
export const INTERVIEW_LENGTH = MAIN_ORDER.length;

// Expose the SkillId mapping for the stage recommendation
export const COMP_TO_SKILL: Record<Competency, SkillId> = {
  phishing: "phishing",
  info_protect: "office",
  access_mgmt: "access",
  social_eng: "social",
  incident_response: "integrated",
};
