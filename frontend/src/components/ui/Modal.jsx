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
          {/* Separate backdrop layer */}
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
            <div className="flex items-start justify-between gap-4 border-b border-gray-200 pb-4 dark:border-neutral-700">
              <div>
                <h2 id={titleId} className="text-xl font-bold text-gray-900 dark:text-white">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose dark:text-gray-300 dark:hover:bg-neutral-800 dark:hover:text-white"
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
