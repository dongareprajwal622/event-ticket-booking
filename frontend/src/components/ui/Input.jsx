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
          className={`block text-sm font-medium text-gray-900 dark:text-gray-100 ${labelClassName}`}
        >
          {label}
        </label>
      )}
      <div className="relative mt-1.5">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          className={`block w-full rounded-md border border-gray-300 bg-white py-2 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder-gray-400 ${
            Icon ? "pl-9" : "px-3"
          } ${rightElement ? "pr-10" : "pr-3"} ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
    </div>
  );
}
