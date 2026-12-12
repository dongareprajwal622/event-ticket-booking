export default function Card({ hoverLift = false, className = "", children, ...props }) {
  return (
    <div
      className={`rounded-lg border border-border bg-surface text-ink shadow-sm ${
        hoverLift ? "transition-transform duration-200 hover:-translate-y-0.5" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
