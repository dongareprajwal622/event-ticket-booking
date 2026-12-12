import { useEffect, useState } from "react";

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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-seats-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <h2 id="add-seats-title" className="text-lg font-bold text-slate-900">
          Add seats — {event.name}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Current seats available: {event.seats_available}
        </p>

        {activeError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
          >
            {activeError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="add-seats-input" className="block text-sm font-medium text-slate-700">
              Additional seats
            </label>
            <input
              id="add-seats-input"
              type="number"
              min="1"
              step="1"
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {loading ? "Adding..." : "Add seats"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

