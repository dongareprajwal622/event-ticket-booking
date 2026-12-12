import { AnimatePresence, motion } from "framer-motion";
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
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Separate full-screen backdrop layer */}
          <div
            aria-hidden="true"
            onClick={onClose}
            className="fixed inset-0 z-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Solid dialog panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className={`relative z-10 w-full ${maxWidth} rounded-2xl border border-gray-200 bg-white p-6 text-gray-900 shadow-2xl dark:border-neutral-700 dark:bg-neutral-900 dark:text-white`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-default pb-4">
              <div>
                <h2 id={titleId} className="text-xl font-bold text-primary">
                  {title}
                </h2>
                {subtitle && <p className="mt-1 text-xs text-muted">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-muted hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
