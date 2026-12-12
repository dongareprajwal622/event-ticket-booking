import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "border border-ink bg-ink text-paper hover:border-vermilion hover:bg-vermilion hover:text-paper dark:border-paper dark:bg-paper dark:text-ink dark:hover:border-vermilion dark:hover:bg-vermilion dark:hover:text-paper",
  secondary:
    "border border-ink/35 bg-paper text-ink hover:border-ink dark:border-paper/35 dark:bg-ink dark:text-paper dark:hover:border-paper",
  danger:
    "border border-vermilion bg-transparent text-vermilion hover:bg-vermilion hover:text-paper",
  ghost:
    "border border-transparent text-muted hover:text-ink dark:hover:text-paper",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs gap-1.5",
  md: "px-4 py-2 text-sm gap-2",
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
      className={`inline-flex items-center justify-center rounded font-medium tracking-tight transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-45 dark:focus-visible:ring-offset-ink ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
