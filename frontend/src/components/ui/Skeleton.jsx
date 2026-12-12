export default function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded border border-ink/15 bg-ink/10 dark:border-bone/15 dark:bg-bone/10 ${className}`}
    />
  );
}
