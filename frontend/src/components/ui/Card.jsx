export default function Card({ hoverLift = false, className = "", children, ...props }) {
  return (
    <div
      className={`rounded border border-ink/20 bg-paper dark:border-paper/20 dark:bg-ink ${
        hoverLift
          ? "transition-transform duration-200 hover:-translate-y-1 hover:border-ink dark:hover:border-paper"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
