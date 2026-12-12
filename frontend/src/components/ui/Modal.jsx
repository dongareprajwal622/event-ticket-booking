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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
    >
      <div
        className={`w-full ${maxWidth} rounded-xl border border-ink/15 bg-surface p-6 text-ink shadow-lift dark:border-paper/15 dark:bg-ink-surface dark:text-paper`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 pb-4 dark:border-paper/10">
          <div>
            <h2
              id={titleId}
              className="font-display text-2xl font-bold tracking-tight text-ink dark:text-paper"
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
            className="rounded-md p-1.5 text-muted transition hover:bg-ink/5 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion dark:hover:bg-paper/10 dark:hover:text-paper"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
