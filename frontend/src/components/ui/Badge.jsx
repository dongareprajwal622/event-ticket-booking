const TONES = {
  signal: "border-signal text-signal bg-signal/10",
  ink: "border-ink/35 text-ink bg-ink/5 dark:border-bone/35 dark:text-bone dark:bg-bone/10",
  muted: "border-muted/50 text-muted bg-transparent",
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
