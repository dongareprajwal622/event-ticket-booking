import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "border border-ink bg-ink text-bone hover:border-signal hover:bg-signal hover:text-ink dark:border-bone dark:bg-bone dark:text-ink dark:hover:border-signal dark:hover:bg-signal dark:hover:text-ink",
  signal:
    "border border-signal bg-signal text-ink hover:bg-ink hover:text-bone dark:hover:bg-bone dark:hover:text-ink",
  secondary:
    "border border-ink/25 bg-bone text-ink hover:border-ink dark:border-bone/25 dark:bg-ink dark:text-bone dark:hover:border-bone",
  danger:
    "border border-signal bg-bone text-signal hover:bg-signal hover:text-ink dark:bg-ink dark:hover:bg-signal dark:hover:text-ink",
  ghost:
    "text-muted hover:bg-ink/5 hover:text-ink dark:hover:bg-bone/10 dark:hover:text-bone",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs gap-1.5",
  md: "px-4 py-2.5 text-sm gap-2",
  lg: "px-6 py-3 text-sm gap-2",
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded font-semibold uppercase tracking-wide transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-bone disabled:cursor-not-allowed disabled:opacity-45 dark:focus-visible:ring-offset-ink ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
