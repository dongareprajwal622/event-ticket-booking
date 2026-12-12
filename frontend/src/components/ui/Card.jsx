export default function Card({ hoverLift = false, className = "", children, ...props }) {
  return (
    <div
      className={`rounded border border-ink/20 bg-bone text-ink dark:border-bone/20 dark:bg-ink dark:text-bone ${
        hoverLift ? "transition-transform duration-200 hover:-translate-y-1 hover:border-ink dark:hover:border-bone" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
