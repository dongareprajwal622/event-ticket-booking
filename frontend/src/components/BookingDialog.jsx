import { useEffect, useState } from "react";
import { AlertCircle, CalendarClock, MapPin, Ticket } from "lucide-react";
import { formatDateTime, formatPrice } from "../utils/format";
import { Button, Modal, Stepper } from "./ui";

export default function BookingDialog({ event, loading, error, onClose, onConfirm }) {
  const [quantity, setQuantity] = useState("1");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    setQuantity("1");
    setValidationError("");
  }, [event]);

  if (!event) return null;

  const parsed = Number(quantity);
  const isValidWhole = Number.isInteger(parsed) && parsed >= 1 && parsed <= event.seats_available;
  const total = isValidWhole ? Number(event.price) * parsed : 0;
  const activeError = validationError || error;

  async function handleSubmit(e) {
    e.preventDefault();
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
    <Modal
      open={Boolean(event)}
      onClose={onClose}
      titleId="booking-dialog-title"
      title={event.name}
      subtitle={`${event.code} • ${event.venue}`}
    >
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-canvas-border bg-canvas-light/80 px-4 py-3 text-xs text-txt-mutedLight dark:border-ink-700 dark:bg-ink-800/60 dark:text-txt-mutedDark">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-accent-indigo" aria-hidden="true" />
          {event.venue}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock className="h-3.5 w-3.5 text-accent-violet" aria-hidden="true" />
          {formatDateTime(event.starts_at)}
        </span>
      </div>

      {activeError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-2xl border border-tone-rose/30 bg-tone-rose/10 px-4 py-3 text-sm text-tone-rose"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{activeError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
        <Stepper
          id="booking-tickets-input"
          label={`Number of tickets (max ${event.seats_available})`}
          value={quantity}
          min={1}
          max={event.seats_available}
          onChange={setQuantity}
        />

        <div className="flex items-center justify-between rounded-2xl border border-accent-indigo/25 bg-accent-indigo/10 px-4 py-3.5 dark:border-accent-violet/30 dark:bg-ink-800/80">
          <div>
            <span className="block text-xs font-medium text-txt-mutedLight dark:text-txt-mutedDark">
              Total price ({formatPrice(event.price)} each)
            </span>
            <span className="font-display text-2xl font-extrabold text-txt-light dark:text-txt-dark">
              {formatPrice(total)}
            </span>
          </div>
          <Ticket className="h-7 w-7 text-accent-pink" aria-hidden="true" />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {loading ? "Booking..." : "Confirm booking"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
