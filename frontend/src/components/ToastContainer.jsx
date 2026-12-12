import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useToast } from "../hooks/useToast";

const STYLE_BY_TYPE = {
  success:
    "border-tone-emerald/30 bg-canvas-card/95 text-txt-light dark:bg-ink-900/95 dark:text-txt-dark",
  error:
    "border-tone-rose/40 bg-canvas-card/95 text-txt-light dark:bg-ink-900/95 dark:text-txt-dark",
  info: "border-accent-indigo/40 bg-canvas-card/95 text-txt-light dark:bg-ink-900/95 dark:text-txt-dark",
};

const ICON_BY_TYPE = {
  success: { Icon: CheckCircle2, color: "text-tone-emerald" },
  error: { Icon: AlertCircle, color: "text-tone-rose" },
  info: { Icon: Info, color: "text-accent-indigo" },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const iconMeta = ICON_BY_TYPE[toast.type] || ICON_BY_TYPE.info;
        const StatusIcon = iconMeta.Icon;

        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-slide-in-right flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium shadow-glass backdrop-blur-xl dark:shadow-glass-dark ${
              STYLE_BY_TYPE[toast.type] || STYLE_BY_TYPE.info
            }`}
          >
            <StatusIcon className={`mt-0.5 h-4 w-4 shrink-0 ${iconMeta.color}`} aria-hidden="true" />
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-0.5 text-txt-mutedLight transition hover:text-txt-light focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo dark:text-txt-mutedDark dark:hover:text-txt-dark"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
