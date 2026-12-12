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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-4"
    >
      <div
        className={`w-full ${maxWidth} rounded border border-ink bg-bone p-6 text-ink dark:border-bone dark:bg-ink dark:text-bone`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink/15 pb-4 dark:border-bone/15">
          <div>
            <h2
              id={titleId}
              className="font-display text-3xl uppercase tracking-tight text-ink dark:text-bone"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 font-mono text-xs text-muted">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded border border-ink/20 p-1.5 text-muted transition-colors hover:border-signal hover:text-signal focus:outline-none focus-visible:ring-2 focus-visible:ring-signal dark:border-bone/20"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
