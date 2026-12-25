import { describe, expect, it } from "vitest";
import { backScreen, hasStarted, openScreen, playScreen } from "@/game/flow";
import { emptyProgress, type Progress } from "@/game/progress";

const guest = emptyProgress();
const player = (extra: Partial<Progress> = {}): Progress => ({ ...guest, profile: { name: "Sara", dept: "" }, ...extra });
const skipped = { ...guest.interview, done: true, startAtStage: 1 };

describe("the order of the screens", () => {
  it("asks a guest to sign in before anything that saves progress", () => {
    for (const s of ["map", "challenge", "profile", "briefing", "choice", "interview", "interviewText"] as const) expect(openScreen({ s }, guest)).toBeNull();
    expect(openScreen({ s: "mission", id: 1 }, guest)).toBeNull();
    for (const s of ["title", "library", "guide", "docs", "ask", "admin"] as const) expect(openScreen({ s }, guest)).toEqual({ s });
  });

  it("does not let an old unnamed game through", () => {
    const old = { ...guest, completed: [1], xp: 60, onboarded: true, interview: skipped };
    expect(openScreen({ s: "map" }, old)).toBeNull();
    expect(hasStarted(old)).toBe(false);
  });

  it("leads a new player through the welcome and the choice to the map", () => {
    expect(hasStarted(player())).toBe(false);
    expect(openScreen({ s: "map" }, player())).toEqual({ s: "briefing" });
    expect(playScreen(player({ onboarded: true }))).toEqual({ s: "choice" });
    expect(playScreen(player({ onboarded: true, interview: { ...guest.interview, answered: [{ id: "x", choice: 0, score: 1 }] } }))).toEqual({ s: "interview" });
    expect(playScreen(player({ onboarded: true, interview: skipped }))).toEqual({ s: "map" });
    expect(hasStarted(player({ onboarded: true }))).toBe(true);
  });

  it("goes back to the map, never into the middle of a mission", () => {
    const p = player({ onboarded: true, interview: skipped });
    expect(backScreen({ s: "mission", id: 2 }, p)).toEqual({ s: "map" });
    expect(backScreen({ s: "library" }, p)).toEqual({ s: "library" });
    expect(backScreen({ s: "profile" }, guest)).toEqual({ s: "title" });
    expect(backScreen(undefined, p)).toEqual({ s: "title" });
  });
});
