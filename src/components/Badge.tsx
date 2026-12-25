import { useId } from "react";

const BRONZE = { fill: "oklch(0.62 0.11 55)", rim: "oklch(0.78 0.1 65)", core: "oklch(0.42 0.08 45)" };
const SILVER = { fill: "oklch(0.8 0.01 250)", rim: "oklch(0.93 0.005 250)", core: "oklch(0.55 0.015 250)" };
const GOLD = { fill: "oklch(0.82 0.15 85)", rim: "oklch(0.93 0.11 95)", core: "oklch(0.58 0.13 65)" };
/** Three badge colours: bronze (ranks 1-2), silver (3-4), gold (5). */
const RANK_STYLE: Record<number, { fill: string; rim: string; core: string }> = { 1: BRONZE, 2: BRONZE, 3: SILVER, 4: SILVER, 5: GOLD };
export const tierName = (rank: number) => (rank >= 5 ? "ذهبية" : rank >= 3 ? "فضية" : "برونزية");

export function rankColor(rank: number) {
  return (RANK_STYLE[rank] ?? RANK_STYLE[1]!).fill;
}

/** Chest badge: shield crest whose colour, rim and stars evolve with rank. */
export function Badge({ rank, stars = 0, size = 64, glow = false }: { rank: number; stars?: number; size?: number; glow?: boolean }) {
  const s = (RANK_STYLE[rank] ?? RANK_STYLE[1])!;
  const elite = rank >= 5;
  const id = useId(); // several badges can be on one page; a shared id breaks the ones after a hidden badge
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`شارة الرتبة ${rank}`}>
      <defs>
        <radialGradient id={`bg-${id}`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor={s.rim} />
          <stop offset="60%" stopColor={s.fill} />
          <stop offset="100%" stopColor={s.core} />
        </radialGradient>
        <filter id={`glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      {(glow || elite) && <circle cx="50" cy="50" r="44" fill={s.fill} opacity="0.55" filter={`url(#glow-${id})`} />}
      <circle cx="50" cy="50" r="46" fill="oklch(0.2 0.04 255)" stroke={s.rim} strokeWidth={rank >= 4 ? 5 : 3} />
      {elite && <circle cx="50" cy="50" r="40" fill="none" stroke="oklch(0.88 0.13 88)" strokeWidth="1.5" strokeDasharray="4 3" />}
      {/* shield */}
      <path d="M50 18 L76 28 V50 C76 66 64 77 50 83 C36 77 24 66 24 50 V28 Z" fill={`url(#bg-${id})`} stroke={s.rim} strokeWidth="2" />
      {/* stylised falcon wing / chevrons, more layers per rank */}
      {Array.from({ length: Math.min(rank, 4) }).map((_, i) => (
        <path key={i} d={`M34 ${58 - i * 7} L50 ${48 - i * 7} L66 ${58 - i * 7}`} fill="none" stroke="oklch(0.98 0.01 220)" strokeWidth="3" strokeLinecap="round" opacity={0.95 - i * 0.12} />
      ))}
      {elite && <circle cx="50" cy="34" r="4" fill="oklch(0.92 0.12 90)" />}
      {/* earned mission stars, along the lower rim */}
      {Array.from({ length: 5 }).map((_, i) => {
        const a = Math.PI * (0.32 + i * 0.09);
        const x = 50 + Math.cos(a) * 44.5;
        const y = 50 + Math.sin(a) * 44.5;
        return <circle key={i} cx={x} cy={y} r="4" fill={i < stars ? "oklch(0.88 0.13 88)" : "oklch(0.3 0.03 255)"} stroke="oklch(0.15 0.03 255)" strokeWidth="1" />;
      })}
    </svg>
  );
}
