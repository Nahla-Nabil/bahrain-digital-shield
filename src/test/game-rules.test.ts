import { describe, expect, it } from "vitest";
import { detectionResult, gradedResult, hintCost, missionOutcome, rankFor } from "@/game/scoring";
import { isUnlocked, parseProgress } from "@/game/progress";

describe("game rules", () => {
  it("final detection fails with more than one wrong click", () => {
    expect(detectionResult(4, 4, 2, 0, true).passed).toBe(false);
    expect(detectionResult(4, 4, 1, 0, true).passed).toBe(true);
  });
  it("final graded challenge needs 80%", () => {
    expect(gradedResult(2, 3, 0, true).passed).toBe(false);
    expect(gradedResult(4, 5, 0, true).passed).toBe(true);
  });
  it("mission fails when final not passed", () => {
    expect(missionOutcome([{ correct: 5, total: 5, hints: 0, passed: true }, { correct: 1, total: 3, hints: 0, passed: false }]).passed).toBe(false);
  });
  it("difficulty changes free hints, their price and the XP earned", () => {
    const run = [{ correct: 5, total: 5, hints: 4, passed: true }]; // 200 XP before hints
    expect(missionOutcome(run).xp).toBe(195); // 3 free, 1 paid
    expect(missionOutcome(run, "advanced").xp).toBe(235); // 250, 1 free, 3 paid
    expect(missionOutcome(run, "expert").xp).toBe(260); // 300, 4 paid at 10
    expect([hintCost("standard", 2), hintCost("standard", 3), hintCost("expert", 0)]).toEqual([0, 5, 10]);
  });
  it("rank grows with completed missions, capped at 5", () => {
    expect(rankFor(0)).toBe(1);
    expect(rankFor(2)).toBe(3);
    expect(rankFor(5)).toBe(5);
  });
  it("only next mission unlocks; malformed saves reset", () => {
    const p = parseProgress(JSON.stringify({ version: 1, completed: [1, 3] }));
    expect(p.completed).toEqual([1]);
    expect(isUnlocked(p, 2)).toBe(true);
    expect(isUnlocked(p, 3)).toBe(false);
    expect(parseProgress("{bad").completed).toEqual([]);
  });
  it("keeps missions the interview let the player start at after a reload", () => {
    const interview = { answered: [], scores: {}, trail: [], done: true, startAtStage: 3 };
    const p = parseProgress(JSON.stringify({ version: 1, completed: [3, 4], interview }));
    expect(p.completed).toEqual([3, 4]);
    expect(isUnlocked(p, 5)).toBe(true);
    // without the interview placement the same save is not trusted
    const q = parseProgress(JSON.stringify({ version: 1, completed: [3, 4] }));
    expect(q.completed).toEqual([]);
  });
});
