import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { useI18n } from "@/game/i18n";
import { findAccount, forgetAccount, listAccounts } from "@/game/accounts";
import { rankFor } from "@/game/scoring";
import { Badge } from "./Badge";
import { GameButton } from "./ui";

/** Sign in by name: continue a saved player, or start a new one. Everything stays on this device. */
export function AccountDialog({ toPlay = false, onSignIn, onClose }: { /** opened on the way to playing, not from the sign-in button */ toPlay?: boolean; onSignIn: (profile: { name: string; dept: string }, fresh?: boolean) => void; onClose: () => void }) {
  const { t, fmt, lang, dir, rankName } = useI18n();
  const [accounts, setAccounts] = useState(listAccounts);
  const [name, setName] = useState("");
  const [dept, setDept] = useState("");
  const [known, setKnown] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const num = (n: number) => n.toLocaleString(lang === "ar" ? "ar-EG" : "en-US");
  const field = "w-full rounded-xl border border-input bg-background px-4 py-3 text-foreground outline-none focus:border-primary";

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !box.current) return;
      const f = [...box.current.querySelectorAll<HTMLElement>("button, input")];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); before?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = () => {
    const n = name.trim().slice(0, 40);
    if (!n) return;
    if (known === null && findAccount(n)) return setKnown(n);
    onSignIn({ name: n, dept: dept.trim().slice(0, 60) });
  };

  return (
    <div dir={dir} className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#061630]/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div ref={box} role="dialog" aria-modal="true" aria-label={t.signIn} tabIndex={-1} onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="relative w-full max-w-md rounded-3xl border border-gold/50 bg-card p-6 text-foreground shadow-2xl outline-none md:p-8">
        <button onClick={onClose} aria-label={t.close} className="absolute end-4 top-4 rounded-full p-2 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" aria-hidden /></button>
        <h2 className="pe-10 font-display text-2xl md:text-3xl">{toPlay ? t.signInPlay : t.signInTitle}</h2>
        <p className="mb-5 mt-1 text-sm leading-relaxed text-muted-foreground">{t.signInDesc}</p>

        {known !== null ? (
          <div className="space-y-3">
            <p className="font-bold">{fmt(t.signInKnown, { name: `\u2068${known}\u2069` })}</p>
            <GameButton className="w-full" onClick={() => onSignIn({ name: known, dept: dept.trim().slice(0, 60) })}>{t.signInResume}</GameButton>
            <GameButton variant="ghost" className="w-full" onClick={() => { if (window.confirm(t.resetConfirm)) onSignIn({ name: known, dept: dept.trim().slice(0, 60) }, true); }}>{t.signInFresh}</GameButton>
          </div>
        ) : (
          <>
            {accounts.length > 0 && (
              <div className="mb-5">
                <h3 className="mb-2 text-sm font-bold text-muted-foreground">{t.signInSaved}</h3>
                <ul className="max-h-56 space-y-2 overflow-y-auto pb-1.5">
                  {accounts.map((a) => {
                    const rank = rankFor(a.completed);
                    return (
                      <li key={a.name} className="flex items-center gap-1">
                        <button onClick={() => onSignIn({ name: a.name, dept: a.dept })} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-border bg-background/60 px-3 py-2.5 text-start transition hover:border-primary hover:bg-primary/5">
                          <Badge rank={rank} stars={a.completed} size={40} />
                          <span className="min-w-0"><bdi className="block truncate font-bold">{a.name}</bdi><span className="text-xs text-muted-foreground">{rankName(rank)}{a.xp > 0 && ` · ${fmt(t.homePoints, { n: num(a.xp) })}`}</span></span>
                        </button>
                        <button aria-label={fmt(t.signInForget, { name: a.name })} onClick={() => { if (window.confirm(fmt(t.signInForgetAsk, { name: a.name }))) { forgetAccount(a.name); setAccounts(listAccounts()); } }}
                          className="rounded-full p-2.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><X className="h-4 w-4" aria-hidden /></button>
                      </li>
                    );
                  })}
                </ul>
                <h3 className="mb-2 mt-5 text-sm font-bold text-muted-foreground">{t.signInNew}</h3>
              </div>
            )}
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
              <label className="block text-sm"><span className="mb-1 block text-muted-foreground">{t.nameLabel}</span>
                <input required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder={t.namePh} className={field} /></label>
              <label className="block text-sm"><span className="mb-1 block text-muted-foreground">{t.deptLabel}</span>
                <input maxLength={60} value={dept} onChange={(e) => setDept(e.target.value)} placeholder={t.deptPh} className={field} /></label>
              <GameButton type="submit" disabled={!name.trim()} className="w-full">{t.signInGo}</GameButton>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}
