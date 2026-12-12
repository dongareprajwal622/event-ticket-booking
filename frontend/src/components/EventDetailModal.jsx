import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useMotionPrefs } from "../motion";
import {
  CATEGORY_BANNER_GRADIENTS,
  formatDateTime,
  formatPrice,
  hasEventStarted,
} from "../utils/format";
import { Badge, Button, HandUnderline, Stepper } from "./ui";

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
          transition={{ duration: prefersReduced ? 0.12 : 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4"
        >
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 165, damping: 24 }}
            className="relative grid w-full max-w-3xl overflow-hidden rounded-md border border-ink bg-paper text-ink will-change-transform dark:border-paper/40 dark:bg-ink dark:text-paper sm:grid-cols-5"
          >
            {/* Shared-element poster visual */}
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
                  <span className="font-display text-3xl font-black italic opacity-30">
                    {event.category}
                  </span>
                </div>
              )}
              <span className="absolute left-3 top-3 rounded border border-paper/30 bg-ink/85 px-2 py-0.5 font-mono text-[11px] font-bold text-paper">
                {event.code}
              </span>
            </motion.div>

            {/* Editorial detail + stepper */}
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
                    className="rounded border border-ink/20 p-1.5 text-ink transition hover:border-vermilion hover:text-vermilion focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion dark:border-paper/20 dark:text-paper"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <h2
                  id="event-detail-title"
                  className="mt-4 font-display text-2xl font-black leading-tight tracking-tight sm:text-3xl"
                >
                  {event.name}
                </h2>
                <HandUnderline className="mt-1 max-w-[110px]" />

                <dl className="mt-4 space-y-1.5 border-y border-ink/15 py-3 font-mono text-xs dark:border-paper/15">
                  <div className="flex justify-between gap-3">
                    <dt className="uppercase text-muted">Venue</dt>
                    <dd className="text-right font-medium">{event.venue}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="uppercase text-muted">Date</dt>
                    <dd className="text-right font-medium">{formatDateTime(event.starts_at)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="uppercase text-muted">Admission</dt>
                    <dd className="font-bold text-vermilion">{formatPrice(event.price)}</dd>
                  </div>
                </dl>

                {!soldOut && !started && event.seats_available <= 5 && (
                  <p className="mt-2 font-mono text-xs text-vermilion">
                    Only {event.seats_available} left. Don&apos;t overthink it.
                  </p>
                )}
              </div>

              {activeError && (
                <div
                  role="alert"
                  className="mt-4 rounded border border-vermilion bg-vermilion/10 px-3.5 py-2.5 text-sm text-vermilion"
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

                <div className="flex items-center justify-between border-t border-ink/15 pt-3 dark:border-paper/15">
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
