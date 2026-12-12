export default function Card({ hoverLift = false, className = "", children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-canvas-border bg-canvas-card/90 shadow-glass backdrop-blur-md dark:border-ink-700/80 dark:bg-ink-900/75 dark:shadow-glass-dark ${
        hoverLift
          ? "transition-all duration-300 hover:-translate-y-1 hover:border-accent-indigo/40 hover:shadow-card-hover dark:hover:border-accent-violet/50"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

