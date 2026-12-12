import { X } from "lucide-react";
import { useToast } from "../hooks/useToast";

const STYLE_BY_TYPE = {
  success: "border-ink bg-bone text-ink dark:border-bone dark:bg-ink dark:text-bone",
  error: "border-signal bg-bone text-signal dark:bg-ink",
  info: "border-ink/40 bg-bone text-ink dark:border-bone/40 dark:bg-ink dark:text-bone",
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`flex items-start justify-between gap-3 rounded border px-4 py-3 text-sm font-medium ${
            STYLE_BY_TYPE[toast.type] || STYLE_BY_TYPE.info
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 text-muted transition-colors hover:text-signal focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
