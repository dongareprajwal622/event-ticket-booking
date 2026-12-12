import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-brand-gradient text-txt-dark shadow-glow hover:bg-brand-gradient-hover hover:shadow-glow-lg active:scale-[0.99]",
  secondary:
    "border border-canvas-border bg-canvas-card text-txt-light hover:bg-canvas-light dark:border-ink-700 dark:bg-ink-800/80 dark:text-txt-dark dark:hover:bg-ink-700",
  danger:
    "border border-tone-rose/30 bg-tone-rose/10 text-tone-rose hover:bg-tone-rose/20",
  ghost:
    "text-txt-mutedLight hover:bg-canvas-border/50 hover:text-txt-light dark:text-txt-mutedDark dark:hover:bg-ink-800 dark:hover:text-txt-dark",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs gap-1.5",
  md: "px-4 py-2.5 text-sm gap-2",
  lg: "px-5 py-3 text-sm gap-2",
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
      className={`inline-flex items-center justify-center rounded-2xl font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-light disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-ink-950 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

