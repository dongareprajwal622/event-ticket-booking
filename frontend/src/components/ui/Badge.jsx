const TONES = {
  vermilion: "border-vermilion text-vermilion bg-vermilion/10",
  ink: "border-ink/35 text-ink bg-ink/5 dark:border-paper/35 dark:text-paper dark:bg-paper/10",
  muted: "border-muted/50 text-muted bg-transparent",
  emerald: "border-ink/40 text-ink bg-ink/5 dark:border-paper/40 dark:text-paper dark:bg-paper/10",
  amber: "border-vermilion/60 text-vermilion bg-vermilion/10",
  rose: "border-vermilion text-vermilion bg-vermilion/10",
  indigo: "border-ink/35 text-ink bg-ink/5 dark:border-paper/35 dark:text-paper dark:bg-paper/10",
  pink: "border-vermilion text-vermilion bg-vermilion/10",
  neutral: "border-muted/50 text-muted bg-transparent",
};

export default function Badge({ tone = "ink", className = "", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider ${
        TONES[tone] || TONES.ink
      } ${className}`}
    >
      {children}
    </span>
  );
}
