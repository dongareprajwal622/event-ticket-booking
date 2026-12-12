import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-ink text-paper hover:bg-vermilion dark:bg-paper dark:text-ink dark:hover:bg-vermilion dark:hover:text-paper shadow-sm",
  secondary:
    "border border-ink/20 bg-surface text-ink hover:border-ink/50 dark:border-paper/20 dark:bg-ink-surface dark:text-paper dark:hover:border-paper/50",
  danger:
    "border border-vermilion/50 bg-vermilion/10 text-vermilion hover:bg-vermilion hover:text-paper",
  ghost:
    "text-muted hover:bg-ink/5 hover:text-ink dark:hover:bg-paper/5 dark:hover:text-paper",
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
      className={`inline-flex items-center justify-center rounded-md font-semibold tracking-tight transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-45 dark:focus-visible:ring-offset-ink ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
