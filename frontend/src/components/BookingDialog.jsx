import { useEffect, useState } from "react";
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
      subtitle={`${event.code} • ${event.venue} • ${formatDateTime(event.starts_at)}`}
    >
      {activeError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-200"
        >
          {activeError}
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

        <div className="flex items-center justify-between border-t border-gray-200 pt-4 dark:border-neutral-700">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Total price</span>
          <span className="text-xl font-bold text-gray-900 dark:text-white">
            {formatPrice(total)}
          </span>
        </div>

        <div className="flex items-center justify-end gap-2">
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
