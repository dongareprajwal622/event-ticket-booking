import { useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  Drama,
  MapPin,
  Mic2,
  Music,
  Ticket,
  Trophy,
  X,
} from "lucide-react";
import {
  CATEGORY_BANNER_GRADIENTS,
  formatDateTime,
  formatPrice,
  hasEventStarted,
} from "../utils/format";
import { Badge, Button, Stepper } from "./ui";

const CATEGORY_ICONS = {
  concert: Music,
  conference: Mic2,
  sports: Trophy,
  theatre: Drama,
};

export default function EventDetailModal({ event, loading, error, onClose, onConfirm }) {
  const [quantity, setQuantity] = useState("1");
  const [validationError, setValidationError] = useState("");
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setQuantity("1");
    setValidationError("");
    setImgFailed(false);
  }, [event]);

  if (!event) return null;

  const started = hasEventStarted(event.starts_at);
  const soldOut = event.seats_available <= 0;
  const bookingDisabled = started || soldOut;

  let submitLabel = "Confirm booking";
  if (started) submitLabel = "Event started";
  else if (soldOut) submitLabel = "Sold out";
  else if (loading) submitLabel = "Booking...";

  const parsed = Number(quantity);
  const isValidWhole = Number.isInteger(parsed) && parsed >= 1 && parsed <= event.seats_available;
  const total = !bookingDisabled && isValidWhole ? Number(event.price) * parsed : 0;
  const activeError = validationError || error;

  const CategoryIcon = CATEGORY_ICONS[event.category] || Music;
  const fallbackGradient = CATEGORY_BANNER_GRADIENTS[event.category] || "bg-brand-gradient";
  const showImage = Boolean(event.image_url) && !imgFailed;

  async function handleSubmit(e) {
    e.preventDefault();
    if (bookingDisabled) return;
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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/75 p-4 backdrop-blur-md"
    >
      <div className="relative grid w-full max-w-2xl animate-fade-in-up overflow-hidden rounded-3xl border border-canvas-border bg-canvas-card shadow-glass-dark dark:border-ink-700 dark:bg-ink-900 sm:grid-cols-5">
        {/* Left poster visual */}
        <div className="relative h-52 bg-ink-950 sm:col-span-2 sm:h-auto">
          {showImage ? (
            <img
              src={event.image_url}
              alt={event.name}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className={`flex h-full w-full items-center justify-center ${fallbackGradient}`}>
              <CategoryIcon className="h-20 w-20 text-txt-dark/35" aria-hidden="true" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 rounded-pill bg-ink-950/75 px-2.5 py-0.5 font-mono text-xs font-semibold text-txt-dark backdrop-blur-sm">
            {event.code}
          </span>
        </div>

        {/* Right details + booking form */}
        <div className="flex flex-col justify-between p-6 sm:col-span-3">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="indigo" className="capitalize">
                  {event.category}
                </Badge>
                <Badge tone={soldOut ? "rose" : event.seats_available < 20 ? "amber" : "emerald"}>
                  {event.seats_available} seats left
                </Badge>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="rounded-xl p-1.5 text-txt-mutedLight transition hover:bg-canvas-light hover:text-txt-light focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo dark:text-txt-mutedDark dark:hover:bg-ink-800 dark:hover:text-txt-dark"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <h2
              id="event-detail-title"
              className="mt-3 font-display text-2xl font-extrabold tracking-tight text-txt-light dark:text-txt-dark"
            >
              {event.name}
            </h2>

            <div className="mt-3 space-y-1.5 text-sm text-txt-mutedLight dark:text-txt-mutedDark">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-accent-pink" aria-hidden="true" />
                <span>{event.venue}</span>
              </p>
              <p className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 shrink-0 text-accent-indigo" aria-hidden="true" />
                <span>{formatDateTime(event.starts_at)}</span>
              </p>
            </div>
          </div>

          {activeError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-2xl border border-tone-rose/30 bg-tone-rose/10 px-3.5 py-2.5 text-sm text-tone-rose"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{activeError}</span>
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

            <div className="flex items-center justify-between rounded-2xl border border-accent-indigo/25 bg-accent-indigo/10 px-4 py-3 dark:border-accent-violet/30 dark:bg-ink-800/80">
              <div>
                <span className="block text-xs text-txt-mutedLight dark:text-txt-mutedDark">
                  {bookingDisabled
                    ? "Ticket price"
                    : `Total (${formatPrice(event.price)} × ${isValidWhole ? parsed : 0})`}
                </span>
                <span className="font-display text-xl font-extrabold text-txt-light dark:text-txt-dark">
                  {bookingDisabled ? formatPrice(event.price) : formatPrice(total)}
                </span>
              </div>
              <Ticket className="h-6 w-6 text-accent-pink" aria-hidden="true" />
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
              <Button
                type="submit"
                variant={bookingDisabled ? "secondary" : "primary"}
                disabled={bookingDisabled}
                loading={loading}
              >
                {submitLabel}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

