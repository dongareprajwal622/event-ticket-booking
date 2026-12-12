import { useEffect, useState } from "react";
import { CATEGORIES } from "../utils/format";

function toLocalInputValue(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

const INITIAL_FORM = {
  code: "",
  name: "",
  venue: "",
  category: "concert",
  starts_at: "",
  price: "25.00",
  seats_available: "50",
};

export default function AdminEventModal({ open, event, loading, error, onClose, onSave }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    setValidationError("");
    if (event) {
      setForm({
        code: event.code,
        name: event.name,
        venue: event.venue,
        category: event.category,
        starts_at: toLocalInputValue(event.starts_at),
        price: String(event.price),
        seats_available: String(event.seats_available),
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [event, open]);

  if (!open) return null;

  const activeError = validationError || error;

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setValidationError("");

    if (!form.code.trim() || !form.name.trim() || !form.venue.trim() || !form.starts_at) {
      setValidationError("All event fields are required.");
      return;
    }

    const seats = Number(form.seats_available);
    if (!Number.isInteger(seats) || seats < 0) {
      setValidationError("Seats available must be a whole number >= 0.");
      return;
    }

    const priceNum = Number(form.price);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setValidationError("Price must be a valid non-negative amount.");
      return;
    }

    await onSave({
      code: form.code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      starts_at: new Date(form.starts_at).toISOString(),
      price: priceNum.toFixed(2),
      seats_available: seats,
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-event-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 id="admin-event-modal-title" className="text-xl font-bold text-slate-900">
            {event ? "Edit event" : "Create event"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        {activeError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {activeError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ev-code" className="block text-sm font-medium text-slate-700">
              Event code
            </label>
            <input
              id="ev-code"
              type="text"
              value={form.code}
              onChange={(e) => updateField("code", e.target.value)}
              placeholder="CONF-2026"
              className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ev-category" className="block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              id="ev-category"
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm capitalize focus:border-brand-500 focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="ev-name" className="block text-sm font-medium text-slate-700">
              Event name
            </label>
            <input
              id="ev-name"
              type="text"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Summer Music Festival"
              className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="ev-venue" className="block text-sm font-medium text-slate-700">
              Venue
            </label>
            <input
              id="ev-venue"
              type="text"
              value={form.venue}
              onChange={(e) => updateField("venue", e.target.value)}
              placeholder="National Stadium"
              className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="ev-starts" className="block text-sm font-medium text-slate-700">
              Starts at
            </label>
            <input
              id="ev-starts"
              type="datetime-local"
              value={form.starts_at}
              onChange={(e) => updateField("starts_at", e.target.value)}
              className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ev-price" className="block text-sm font-medium text-slate-700">
              Price ($)
            </label>
            <input
              id="ev-price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => updateField("price", e.target.value)}
              className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ev-seats" className="block text-sm font-medium text-slate-700">
              Seats available
            </label>
            <input
              id="ev-seats"
              type="number"
              min="0"
              step="1"
              value={form.seats_available}
              onChange={(e) => updateField("seats_available", e.target.value)}
              className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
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
              {loading ? "Saving..." : event ? "Save changes" : "Create event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

