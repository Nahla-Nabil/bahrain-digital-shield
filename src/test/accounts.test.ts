import { beforeEach, describe, expect, it } from "vitest";
import { findAccount, forgetAccount, listAccounts, rename, signIn, signOut } from "@/game/accounts";
import { emptyProgress, type Progress } from "@/game/progress";

const player = (name: string, extra: Partial<Progress> = {}): Progress => ({ ...emptyProgress(), profile: { name, dept: "" }, ...extra });

describe("accounts on this device", () => {
  beforeEach(() => window.localStorage.clear());

  it("signing out leaves a clean game but keeps language and theme", () => {
    const p = signOut(player("Sara", { xp: 120, completed: [1], lang: "en", theme: "dark" }));
    expect(p).toMatchObject({ profile: null, xp: 0, completed: [], lang: "en", theme: "dark" });
    expect(listAccounts()).toEqual([{ name: "Sara", dept: "", xp: 120, completed: 1 }]);
  });

  it("the same name finds its progress again, whatever the spacing or case", () => {
    const out = signOut(player("Sara Ali", { xp: 120, completed: [1] }));
    expect(signIn(out, { name: " sara  ali ", dept: "" })).toMatchObject({ xp: 120, completed: [1], profile: { name: "Sara Ali" } });
    expect(signIn(out, { name: "Sara Ali", dept: "" }, true)).toMatchObject({ xp: 0, completed: [] });
  });

  it("a guest keeps what they played when they sign in with a new name", () => {
    expect(signIn({ ...emptyProgress(), xp: 40 }, { name: "Omar", dept: "IT" })).toMatchObject({ xp: 40, profile: { name: "Omar", dept: "IT" } });
  });

  it("switching players never mixes their progress", () => {
    const b = signIn(player("Sara", { xp: 120 }), { name: "Omar", dept: "" });
    expect(b.xp).toBe(0);
    expect(findAccount("Sara")?.xp).toBe(120);
  });

  it("a player cannot take the name of another saved player", () => {
    signOut(player("Sara", { xp: 120 }));
    const omar = player("Omar", { xp: 40 });
    expect(rename(omar, { name: " sara ", dept: "" })).toBeNull();
    expect(rename(omar, { name: "Omar K", dept: "IT" })).toMatchObject({ xp: 40, profile: { name: "Omar K", dept: "IT" } });
    expect(findAccount("Sara")?.xp).toBe(120);
  });

  it("forgets an account and survives broken storage", () => {
    signOut(player("Sara"));
    forgetAccount("sara");
    expect(listAccounts()).toEqual([]);
    window.localStorage.setItem("cyber-falcon-accounts-v1", "{oops");
    expect(listAccounts()).toEqual([]);
  });
});
