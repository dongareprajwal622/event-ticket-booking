import { X } from "lucide-react";

export default function Modal({
  open,
  onClose,
  titleId,
  title,
  subtitle,
  maxWidth = "max-w-md",
  children,
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/70 p-4 backdrop-blur-md"
    >
      <div
        className={`w-full ${maxWidth} animate-fade-in-up rounded-3xl border border-canvas-border bg-canvas-card p-6 shadow-glass dark:border-ink-700 dark:bg-ink-900 dark:shadow-glass-dark`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id={titleId}
              className="font-display text-xl font-bold tracking-tight text-txt-light dark:text-txt-dark"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-xs text-txt-mutedLight dark:text-txt-mutedDark">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-xl p-1.5 text-txt-mutedLight transition hover:bg-canvas-light hover:text-txt-light focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo dark:text-txt-mutedDark dark:hover:bg-ink-800 dark:hover:text-txt-dark"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

