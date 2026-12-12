const TONES = {
  accent: "border-accent bg-accent text-white",
  ink: "border-default bg-surface-muted text-primary",
  muted: "border-default bg-surface-muted text-muted",
  neutral: "border-default bg-surface-muted text-muted",
};

export default function Badge({ tone = "ink", className = "", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-semibold tracking-wide ${
        TONES[tone] || TONES.ink
      } ${className}`}
    >
      {children}
    </span>
  );
}
