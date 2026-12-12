const TONES = {
  indigo: "bg-accent-indigo/15 text-brand-700 ring-accent-indigo/30 dark:text-brand-100",
  violet: "bg-accent-violet/15 text-brand-700 ring-accent-violet/30 dark:text-brand-100",
  pink: "bg-accent-pink/15 text-accent-pink ring-accent-pink/30",
  emerald: "bg-tone-emerald/15 text-tone-emerald ring-tone-emerald/30",
  amber: "bg-tone-amber/15 text-tone-amber ring-tone-amber/30",
  rose: "bg-tone-rose/15 text-tone-rose ring-tone-rose/30",
  neutral:
    "bg-canvas-light text-txt-mutedLight ring-canvas-border dark:bg-ink-800 dark:text-txt-mutedDark dark:ring-ink-700",
};

export default function Badge({ tone = "neutral", className = "", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        TONES[tone] || TONES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

