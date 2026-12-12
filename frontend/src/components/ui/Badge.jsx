const TONES = {
  rose: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200",
  solidRose: "border-rose bg-rose text-white",
  ink: "border-gray-200 bg-gray-100 text-gray-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-200",
  muted: "border-gray-200 bg-gray-100 text-gray-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-300",
  neutral: "border-gray-200 bg-gray-100 text-gray-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-300",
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
