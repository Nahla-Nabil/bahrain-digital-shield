import { describe, expect, it } from "vitest";
import {
  buildProfile,
  emptyInterview,
  getScenario,
  INTERVIEW_LENGTH,
  nextScenarioId,
  overallPercent,
  record,
} from "../game/interview";

describe("Falcon Interview", () => {
  it("starts with the first main scenario", () => {
    const state = emptyInterview();
    expect(nextScenarioId(state)).not.toBeNull();
  });

  it("records a correct answer and advances", () => {
    const state = emptyInterview();
    const id = nextScenarioId(state)!;
    const s = getScenario(id)!;
    const correctIdx = s.choices.findIndex((c) => c.score === 1);
    expect(correctIdx).toBeGreaterThanOrEqual(0);
    const next = record(state, id, correctIdx);
    expect(next.answered.length).toBe(1);
    expect(next.answered[0]?.score).toBe(1);
  });

  it("branches to a follow-up when the wrong choice has one", () => {
    // wa-boss-code: first wrong choice has followUpId
    const s = getScenario("wa-boss-code")!;
    const wrongIdx = s.choices.findIndex((c) => c.score === 0 && c.followUpId);
    expect(wrongIdx).toBeGreaterThanOrEqual(0);
    const after = record(emptyInterview(), "wa-boss-code", wrongIdx);
    expect(after.pendingFollowUp).toBe("wa-boss-code-f1");
    expect(nextScenarioId(after)).toBe("wa-boss-code-f1");
  });

  it("builds a profile after a full run", () => {
    let state = emptyInterview();
    for (let i = 0; i < INTERVIEW_LENGTH; i++) {
      const id = nextScenarioId(state);
      if (!id) break;
      const s = getScenario(id)!;
      const correctIdx = s.choices.findIndex((c) => c.score === 1);
      state = record(state, id, correctIdx);
    }
    const p = buildProfile(state);
    expect(p.overall).toBeGreaterThanOrEqual(80);
    expect(p.recommendedStage).toBeGreaterThanOrEqual(1);
    expect(p.recommendedStage).toBeLessThanOrEqual(5);
  });

  it("recommends stage 1 for a weak overall score", () => {
    let state = emptyInterview();
    for (let i = 0; i < INTERVIEW_LENGTH; i++) {
      const id = nextScenarioId(state);
      if (!id) break;
      const s = getScenario(id)!;
      // pick the WORST choice every time
      const worstIdx = s.choices.reduce((acc, c, idx) => (c.score < s.choices[acc]!.score ? idx : acc), 0);
      state = record(state, id, worstIdx);
    }
    const p = buildProfile(state);
    expect(p.startAtStage).toBe(1);
  });

  it("overall percent is 0..100", () => {
    expect(overallPercent(emptyInterview())).toBe(0);
    const s1 = record(emptyInterview(), "mfa-roaming", 0);
    expect(overallPercent(s1)).toBeGreaterThanOrEqual(0);
    expect(overallPercent(s1)).toBeLessThanOrEqual(100);
  });
});
