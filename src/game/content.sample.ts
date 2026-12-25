import type { MatchStep } from "./types";

/**
 * Missions are data, not code: the engines in `components/games` play whatever a step describes.
 * This is one exercise. The missions themselves are not part of this repository.
 */
export const SAMPLE_STEP: MatchStep = {
  type: "match",
  title: "Digital hardening",
  intro: "Connect each threat to the measure that stops it.",
  pairs: [
    { id: "m1", threat: "Logging in with passwords leaked from another site", defense: "Passkeys, or a long and unique passphrase" },
    { id: "m2", threat: "Repeated approval prompts until the user gives in", defense: "Number matching in the authenticator app" },
    { id: "m3", threat: "A fake Wi-Fi network in a public place", defense: "A personal hotspot instead of open networks" },
  ],
  hints: ["Number matching stops approvals the user did not ask for."],
};
