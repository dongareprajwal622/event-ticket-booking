const TONES = {
  rose: "border-rose/25 bg-rose/10 text-rose-hover",
  solidRose: "border-rose bg-rose text-white",
  ink: "border-border bg-strip text-ink",
  muted: "border-border bg-page text-muted",
  neutral: "border-border bg-page text-muted",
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
