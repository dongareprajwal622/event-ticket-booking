export default function Input({
  id,
  label,
  icon: Icon,
  rightElement,
  className = "",
  labelClassName = "",
  ...props
}) {
  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className={`block text-sm font-medium text-txt-light dark:text-txt-dark ${labelClassName}`}
        >
          {label}
        </label>
      )}
      <div className="relative mt-1.5">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-txt-mutedLight dark:text-txt-mutedDark"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          className={`block w-full rounded-2xl border border-canvas-border bg-canvas-card py-2.5 text-sm text-txt-light placeholder-txt-mutedLight/70 shadow-sm transition focus:border-accent-indigo focus:outline-none focus:ring-2 focus:ring-accent-indigo/25 dark:border-ink-700 dark:bg-ink-800/80 dark:text-txt-dark dark:placeholder-txt-mutedDark/60 dark:focus:border-accent-violet dark:focus:ring-accent-violet/25 ${
            Icon ? "pl-10" : "px-3.5"
          } ${rightElement ? "pr-10" : "pr-3.5"} ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
    </div>
  );
}

