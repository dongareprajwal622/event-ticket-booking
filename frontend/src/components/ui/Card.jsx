export default function Card({ hoverLift = false, className = "", children, ...props }) {
  return (
    <div
      className={`rounded-lg border border-default bg-surface text-primary shadow-sm ${
        hoverLift ? "transition-transform duration-200 hover:-translate-y-0.5" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
