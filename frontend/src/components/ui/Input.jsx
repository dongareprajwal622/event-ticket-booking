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
          className={`block text-sm font-medium text-ink dark:text-paper ${labelClassName}`}
        >
          {label}
        </label>
      )}
      <div className="relative mt-1.5">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          className={`block w-full rounded-md border border-ink/20 bg-paper/60 py-2.5 text-sm text-ink placeholder-muted transition focus:border-vermilion focus:bg-surface focus:outline-none focus:ring-2 focus:ring-vermilion/20 dark:border-paper/20 dark:bg-ink/70 dark:text-paper dark:focus:border-vermilion dark:focus:bg-ink ${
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
