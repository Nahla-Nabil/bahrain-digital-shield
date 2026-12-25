export type SkillId = "phishing" | "office" | "access" | "social" | "integrated";

export type PhishPart = "from" | "subject" | "greeting" | "body" | "link" | "attachment" | "signature" | "msg";

export interface PhishSegment {
  id: string;
  part: PhishPart;
  text: string;
  /** true when this element is a genuine warning sign */
  clue: boolean;
  /** explanation shown when the player clicks it */
  note: string;
  /** chat variant: who sent the message */
  who?: "them" | "me";
}

export interface PhishingStep {
  type: "phishing";
  variant: "email" | "chat";
  title: string;
  intro: string;
  contactName?: string;
  segments: PhishSegment[];
  hints: string[];
  final?: boolean;
}

export interface MatchStep {
  type: "match";
  title: string;
  intro: string;
  pairs: { id: string; threat: string; defense: string }[];
  hints: string[];
  /** Shown as a teaching note after a wrong attempt (why / correct approach). */
  explain?: string;
  final?: boolean;
}

export type OfficeObject =
  | "monitor"
  | "sticky"
  | "docs"
  | "usb"
  | "bin"
  | "badge"
  | "phone"
  | "printer"
  | "plant"
  | "mug"
  | "shredder";

export interface HotspotStep {
  type: "hotspot";
  title: string;
  intro: string;
  night?: boolean;
  risks: Partial<Record<OfficeObject, string>>;
  safe: Partial<Record<OfficeObject, string>>;
  hints: string[];
  final?: boolean;
}

export interface ScenarioStep {
  type: "scenario";
  title: string;
  intro: string;
  items: {
    speaker: string;
    prompt: string;
    options: { text: string; correct: boolean; feedback: string }[];
  }[];
  hints: string[];
  final?: boolean;
}

export interface SequenceStep {
  type: "sequence";
  title: string;
  intro: string;
  /** steps in the correct order */
  order: string[];
  hints: string[];
  /** Shown as a teaching note after a wrong attempt (why / correct approach). */
  explain?: string;
  final?: boolean;
}

export interface SearchStep {
  type: "search";
  title: string;
  intro: string;
  /** security terms to find in the grid, each with a short clue */
  words: { word: string; clue: string }[];
  hints: string[];
  final?: boolean;
}

/** Rich text run inside an email body — plain text, a hyperlink, or an attachment. */
export type MailRun =
  | { kind: "text"; text: string }
  | { kind: "link"; text: string; href: string }
  | { kind: "attachment"; name: string; sizeKB: number; suspicious?: boolean };

/** One email in the realistic Outlook-style inbox game. The player classifies
 *  each with the correct safe action; the clues array feeds the after-action
 *  explanation. */
export interface InboxItem {
  id: string;
  from: string;
  fromEmail: string;
  subject: string;
  date: string;
  body: MailRun[];
  /** The correct action for this email. */
  correct: "report" | "delete" | "safe";
  clues: string[];
  explain: string;
}

export interface InboxStep {
  type: "inbox";
  title: string;
  intro: string;
  items: InboxItem[];
  hints: string[];
  final?: boolean;
}

/** AI-graded free-text response. Player writes a reply to a suspicious message
 *  and Gemini scores it against the provided criteria. */
export interface ReplyStep {
  type: "reply";
  title: string;
  intro: string;
  /** Short setup line: "A colleague sent this on WhatsApp..." */
  scenario: string;
  /** The suspicious message the player must respond to. */
  message: string;
  /** Who sent it (shown as a name tag). */
  sender: string;
  /** 3-5 criteria the player's reply should cover. */
  criteria: string[];
  /** Example of a strong answer, revealed only after submission. */
  modelAnswer: string;
  hints: string[];
  final?: boolean;
}

/** One decision point inside a live incident simulation. The player has
 *  `seconds` to pick an option; running out counts as a miss. */
export interface IncidentNode {
  /** Brief line shown as the live alert — kept under ~20 words. */
  alert: string;
  /** Deeper context shown underneath the alert. */
  detail: string;
  /** Seconds allowed for this decision. */
  seconds: number;
  /** 2-4 options; the first correct option ends the decision. */
  options: {
    text: string;
    correct: boolean;
    feedback: string;
  }[];
}

/** Real-time incident simulation: chained timed decisions under a
 *  SOC-style red-alert interface. Pass threshold is based on correct
 *  decisions (not clicks on options). */
export interface IncidentStep {
  type: "incident";
  title: string;
  intro: string;
  /** Linear sequence of decisions. */
  nodes: IncidentNode[];
  hints: string[];
  final?: boolean;
}

export type Step = PhishingStep | MatchStep | HotspotStep | ScenarioStep | SequenceStep | SearchStep | InboxStep | ReplyStep | IncidentStep;

export interface Mission {
  id: number;
  code: string;
  title: string;
  place: string;
  skill: SkillId;
  narrative: string;
  objective: string;
  steps: Step[];
  achievement: { id: string; name: string; desc: string };
  /** key takeaways shown after completion */
  lessons: string[];
  /** map node position in the map viewBox */
  node: { x: number; y: number };
}

export interface StepResult {
  correct: number;
  total: number;
  hints: number;
  passed: boolean;
}

export type GameEvent = "correct" | "wrong" | "select" | "complete";
