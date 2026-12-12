export default function Input({
  id,
  label,
  icon: Icon,
  rightElement,
  variant = "box",
  className = "",
  labelClassName = "",
  ...props
}) {
  const isUnderline = variant === "underline";

  const baseField = isUnderline
    ? "rounded-none border-0 border-b border-ink/35 bg-transparent py-2.5 text-base text-ink placeholder-muted focus:border-vermilion focus:outline-none dark:border-paper/35 dark:text-paper dark:focus:border-vermilion"
    : "rounded border border-ink/25 bg-paper py-2 text-sm text-ink placeholder-muted focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink dark:border-paper/25 dark:bg-ink dark:text-paper dark:focus:border-paper dark:focus:ring-paper";

  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className={`block font-mono text-xs uppercase tracking-wider text-muted ${labelClassName}`}
        >
          {label}
        </label>
      )}
      <div className="relative mt-1">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          className={`block w-full transition-colors ${baseField} ${
            Icon ? (isUnderline ? "pl-7" : "pl-9") : isUnderline ? "px-0" : "px-3"
          } ${rightElement ? "pr-9" : isUnderline ? "pr-0" : "pr-3"} ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
    </div>
  );
}
