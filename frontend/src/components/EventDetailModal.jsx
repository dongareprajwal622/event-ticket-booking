import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  CalendarClock,
  MapPin,
  Mic2,
  Music,
  Theater,
  Trophy,
  X,
} from "lucide-react";
import { useMotionPrefs } from "../motion";
import {
  CATEGORY_FALLBACK_BG,
  formatDateTime,
  formatPrice,
  hasEventStarted,
} from "../utils/format";
import { Badge, Button, Stepper } from "./ui";

const CATEGORY_ICONS = {
  concert: Music,
  conference: Mic2,
  sports: Trophy,
  theatre: Theater,
};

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
    ? CATEGORY_FALLBACK_BG[event.category] || "bg-ink text-white"
    : "";
  const FallbackIcon = event ? CATEGORY_ICONS[event.category] || Calendar : Calendar;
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
          transition={{ duration: prefersReduced ? 0.08 : 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: prefersReduced ? 0.08 : 0.18 }}
            className="relative grid w-full max-w-3xl overflow-hidden rounded-xl border border-border bg-surface text-ink shadow-xl sm:grid-cols-5"
          >
            {/* Left Poster */}
            <div className="relative h-56 bg-strip sm:col-span-2 sm:h-auto">
              {showImage ? (
                <img
                  src={event.image_url}
                  alt={event.name}
                  width={500}
                  height={750}
                  loading="lazy"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className={`flex h-full w-full items-center justify-center p-6 ${fallbackStyle}`}>
                  <FallbackIcon className="h-16 w-16 opacity-80" aria-hidden="true" />
                </div>
              )}
            </div>

            {/* Right Event Details + Booking Stepper */}
            <div className="flex flex-col justify-between p-6 sm:col-span-3">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="ink">{event.code}</Badge>
                    <Badge tone="ink" className="capitalize">
                      {event.category}
                    </Badge>
                    <Badge tone={soldOut || event.seats_available < 20 ? "rose" : "ink"}>
                      {event.seats_available} seats left
                    </Badge>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="rounded-md p-1.5 text-muted transition-colors hover:bg-page hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <h2 id="event-detail-title" className="mt-3 text-2xl font-bold text-ink">
                  {event.name}
                </h2>

                <div className="mt-3 space-y-2 text-sm text-muted">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-rose" aria-hidden="true" />
                    <span>{event.venue}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 shrink-0 text-rose" aria-hidden="true" />
                    <span>{formatDateTime(event.starts_at)}</span>
                  </p>
                </div>

                <p className="mt-3 text-sm font-medium text-ink">
                  Price per ticket:{" "}
                  <span className="font-bold">{formatPrice(event.price)}</span>
                </p>

                {bookingDisabled && (
                  <p className="mt-3 rounded-md border border-border bg-page px-3.5 py-2 text-sm font-medium text-muted">
                    {started
                      ? "Booking is closed because this event has already started."
                      : "This event is currently sold out."}
                  </p>
                )}
              </div>

              {activeError && (
                <div
                  role="alert"
                  className="mt-4 rounded-md border border-rose/40 bg-rose/10 px-3.5 py-2.5 text-sm font-medium text-rose-hover"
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

                <div className="flex items-center justify-between rounded-lg border border-border bg-page px-4 py-3">
                  <div>
                    <span className="block text-xs font-medium text-muted">
                      {bookingDisabled ? "Ticket price" : "Total"}
                    </span>
                    <span className="text-xl font-bold text-ink">
                      {bookingDisabled ? formatPrice(event.price) : formatPrice(total)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="secondary" onClick={onClose}>
                      Close
                    </Button>
                    <Button type="submit" variant="primary" disabled={bookingDisabled} loading={loading}>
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
