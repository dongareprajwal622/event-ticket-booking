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
  const inputTone = isUnderline
    ? "rounded-none border-0 border-b-2 border-ink/30 bg-transparent py-2.5 text-sm text-ink placeholder-muted transition-colors focus:border-signal focus:outline-none dark:border-bone/30 dark:text-bone dark:focus:border-signal"
    : "rounded border border-ink/25 bg-bone py-2.5 text-sm text-ink placeholder-muted transition-colors focus:border-signal focus:outline-none focus:ring-1 focus:ring-signal dark:border-bone/25 dark:bg-ink dark:text-bone dark:focus:border-signal";

  const horizontalPad = isUnderline
    ? `${Icon ? "pl-7" : "px-0"} ${rightElement ? "pr-8" : "pr-1"}`
    : `${Icon ? "pl-10" : "px-3.5"} ${rightElement ? "pr-10" : "pr-3.5"}`;

  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className={`block font-mono text-xs uppercase tracking-wider text-ink dark:text-bone ${labelClassName}`}
        >
          {label}
        </label>
      )}
      <div className="relative mt-1.5">
        {Icon && (
          <Icon
            className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted ${
              isUnderline ? "left-0" : "left-3.5"
            }`}
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          className={`block w-full ${inputTone} ${horizontalPad} ${className}`}
          {...props}
        />
        {rightElement && (
          <div className={`absolute top-1/2 -translate-y-1/2 ${isUnderline ? "right-0" : "right-2.5"}`}>
            {rightElement}
          </div>
        )}
      </div>
    </div>
  );
}
