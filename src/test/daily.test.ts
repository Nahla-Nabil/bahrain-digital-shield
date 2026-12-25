import { describe, expect, it } from "vitest";
import { currentStreak, emptyDaily, playDaily } from "@/game/daily";

describe("daily challenge", () => {
  it("only one play per day", () => {
    const r = playDaily(emptyDaily(), "2026-11-06", true)!;
    expect(playDaily(r.state, "2026-11-06", true)).toBeNull();
  });
  it("correct gives 15 XP, wrong gives 5", () => {
    expect(playDaily(emptyDaily(), "2026-11-06", true)!.xp).toBe(15);
    expect(playDaily(emptyDaily(), "2026-11-06", false)!.xp).toBe(5);
  });
  it("consecutive days grow the streak, a missed day resets it", () => {
    let s = playDaily(emptyDaily(), "2026-11-30", true)!.state;
    s = playDaily(s, "2026-12-01", false)!.state;
    expect(s.streak).toBe(2);
    expect(currentStreak(s, "2026-12-03")).toBe(0);
    expect(playDaily(s, "2026-12-03", true)!.state.streak).toBe(1);
  });
});
