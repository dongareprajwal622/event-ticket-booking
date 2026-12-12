import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, MapPin, X } from "lucide-react";
import { useMotionPrefs } from "../motion";
import {
  CATEGORY_BANNER_GRADIENTS,
  formatDateTime,
  formatPrice,
  hasEventStarted,
} from "../utils/format";
import { Badge, Button, Stepper } from "./ui";

export default function EventDetailModal({ event, loading, error, onClose, onConfirm }) {
  const [quantity, setQuantity] = useState("1");
  const [validationError, setValidationError] = useState("");
  const [imgFailed, setImgFailed] = useState(false);
  const { prefersReduced } = useMotionPrefs();

  useEffect(() => {
    setQuantity("1");
    setValidationError("");
    setImgFailed(false);
  }, [event]);

  useEffect(() => {
    if (!event) return undefined;
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [event, onClose]);

  const started = event ? hasEventStarted(event.starts_at) : false;
  const soldOut = event ? event.seats_available <= 0 : false;
  const bookingDisabled = started || soldOut;

  let submitLabel = "Confirm booking";
  if (started) submitLabel = "Event started";
  else if (soldOut) submitLabel = "Sold out";
  else if (loading) submitLabel = "Booking...";

  const parsed = Number(quantity);
  const isValidWhole =
    event && Number.isInteger(parsed) && parsed >= 1 && parsed <= event.seats_available;
  const total = event && !bookingDisabled && isValidWhole ? Number(event.price) * parsed : 0;
  const activeError = validationError || error;

  const fallbackStyle = event
    ? CATEGORY_BANNER_GRADIENTS[event.category] || "bg-ink text-paper"
    : "";
  const showImage = Boolean(event?.image_url) && !imgFailed;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!event || bookingDisabled) return;
    setValidationError("");

    const num = Number(quantity);
    if (!Number.isInteger(num) || num < 1 || num > event.seats_available) {
      setValidationError(
        `Please enter a whole number between 1 and ${event.seats_available}.`
      );
      return;
    }

    await onConfirm(event.id, num);
  }

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          key="detail-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-detail-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.12 : 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 165, damping: 24 }}
            className="relative grid w-full max-w-3xl overflow-hidden rounded-xl border border-ink/15 bg-surface text-ink shadow-lift will-change-transform dark:border-paper/15 dark:bg-ink-surface dark:text-paper sm:grid-cols-5"
          >
            {/* Shared-element poster */}
            <motion.div
              layoutId={!prefersReduced ? `poster-${event.id}` : undefined}
              className="relative h-56 bg-ink sm:col-span-2 sm:h-auto"
            >
              {showImage ? (
                <img
                  src={event.image_url}
                  alt={event.name}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className={`flex h-full w-full items-center justify-center p-6 ${fallbackStyle}`}>
                  <span className="font-display text-3xl font-bold italic opacity-30">
                    {event.category}
                  </span>
                </div>
              )}
              <span className="absolute left-3 top-3 rounded-md bg-ink/85 px-2.5 py-0.5 font-mono text-[11px] font-bold text-paper">
                {event.code}
              </span>
            </motion.div>

            {/* Detail + booking form */}
            <div className="flex flex-col justify-between p-6 sm:col-span-3">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="ink">{event.category}</Badge>
                    <Badge tone={soldOut || event.seats_available < 20 ? "vermilion" : "ink"}>
                      {event.seats_available} seats left
                    </Badge>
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

                <h2
                  id="event-detail-title"
                  className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl"
                >
                  {event.name}
                </h2>

                <div className="mt-3 space-y-1.5 text-sm text-muted">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-vermilion" aria-hidden="true" />
                    <span>{event.venue}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 shrink-0 text-vermilion" aria-hidden="true" />
                    <span>{formatDateTime(event.starts_at)}</span>
                  </p>
                </div>

                {!soldOut && !started && event.seats_available <= 5 && (
                  <p className="mt-2 font-mono text-xs text-vermilion">
                    Only {event.seats_available} left. Don&apos;t overthink it.
                  </p>
                )}
              </div>

              {activeError && (
                <div
                  role="alert"
                  className="mt-4 rounded-md border border-vermilion/40 bg-vermilion/10 px-3.5 py-2.5 text-sm text-vermilion"
                >
                  {activeError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                {!bookingDisabled && (
                  <Stepper
                    id="detail-tickets-input"
                    label={`Number of tickets (max ${event.seats_available})`}
                    value={quantity}
                    min={1}
                    max={event.seats_available}
                    onChange={setQuantity}
                  />
                )}

                <div className="flex items-center justify-between rounded-lg bg-paper/70 px-4 py-3 dark:bg-ink/60">
                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                      {bookingDisabled ? "Ticket price" : "Total"}
                    </span>
                    <span className="font-mono text-2xl font-bold">
                      {bookingDisabled ? formatPrice(event.price) : formatPrice(total)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="secondary" onClick={onClose}>
                      Close
                    </Button>
                    <Button type="submit" disabled={bookingDisabled} loading={loading}>
                      {submitLabel}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
