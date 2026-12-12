export default function Card({ hoverLift = false, className = "", children, ...props }) {
  return (
    <div
      className={`rounded-xl border border-ink/10 bg-surface shadow-editorial dark:border-paper/10 dark:bg-ink-surface ${
        hoverLift
          ? "transition-all duration-200 hover:-translate-y-1 hover:shadow-lift"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
