import { X } from "lucide-react";
import { useToast } from "../hooks/useToast";

const STYLE_BY_TYPE = {
  success: "border-ink bg-paper text-ink dark:border-paper dark:bg-ink dark:text-paper",
  error: "border-vermilion bg-paper text-vermilion dark:bg-ink",
  info: "border-ink/40 bg-paper text-ink dark:border-paper/40 dark:bg-ink dark:text-paper",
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
            className="rounded p-0.5 text-muted transition hover:text-vermilion focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
