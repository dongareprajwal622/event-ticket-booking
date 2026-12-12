export default function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded border border-ink/10 bg-ink/10 dark:border-paper/10 dark:bg-paper/10 ${className}`}
    />
  );
}
