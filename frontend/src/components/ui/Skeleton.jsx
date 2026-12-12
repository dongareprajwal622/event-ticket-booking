export default function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-2xl bg-canvas-border/70 dark:bg-ink-800/80 ${className}`}
    />
  );
}

