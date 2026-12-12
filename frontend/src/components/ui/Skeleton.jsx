export default function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg border border-border bg-strip ${className}`}
    />
  );
}
