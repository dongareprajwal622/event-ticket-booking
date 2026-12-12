import { useEffect, useState } from "react";
import { Button, Input, Modal } from "./ui";

export default function AddSeatsModal({ event, loading, error, onClose, onAdd }) {
  const [seats, setSeats] = useState("10");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    setSeats("10");
    setValidationError("");
  }, [event]);

  if (!event) return null;

  const activeError = validationError || error;

  async function handleSubmit(e) {
    e.preventDefault();
    setValidationError("");

    const num = Number(seats);
    if (!Number.isInteger(num) || num < 1) {
      setValidationError("Seats to add must be a whole number >= 1.");
      return;
    }

    await onAdd(event.id, num);
  }

  return (
    <Modal
      open={Boolean(event)}
      onClose={onClose}
      titleId="add-seats-title"
      title={`Add seats — ${event.name}`}
      subtitle={`Current seats available: ${event.seats_available}`}
      maxWidth="max-w-sm"
    >
      {activeError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-200"
        >
          {activeError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
        <Input
          id="add-seats-input"
          label="Additional seats"
          type="number"
          min="1"
          step="1"
          value={seats}
          onChange={(e) => setSeats(e.target.value)}
        />

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {loading ? "Adding..." : "Add seats"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
