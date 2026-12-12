import { useEffect, useState } from "react";
import { CATEGORIES, CATEGORY_BANNER_GRADIENTS } from "../utils/format";
import { Button, Input, Modal } from "./ui";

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
  image_url: "",
};

export default function AdminEventModal({ open, event, loading, error, onClose, onSave }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [validationError, setValidationError] = useState("");
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    setValidationError("");
    setPreviewError(false);
    if (event) {
      setForm({
        code: event.code,
        name: event.name,
        venue: event.venue,
        category: event.category,
        starts_at: toLocalInputValue(event.starts_at),
        price: String(event.price),
        seats_available: String(event.seats_available),
        image_url: event.image_url || "",
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [event, open]);

  const activeError = validationError || error;
  const trimmedUrl = form.image_url.trim();
  const isHttpUrl = /^https?:\/\/.+/i.test(trimmedUrl);

  function updateField(field, value) {
    if (field === "image_url") {
      setPreviewError(false);
    }
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setValidationError("");

    if (!form.code.trim() || !form.name.trim() || !form.venue.trim() || !form.starts_at) {
      setValidationError("All required event fields must be filled in.");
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

    if (trimmedUrl && (!isHttpUrl || trimmedUrl.length > 500)) {
      setValidationError("Image URL must start with http:// or https:// (max 500 chars).");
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
      image_url: trimmedUrl || null,
    });
  }

  const fallbackStyle = CATEGORY_BANNER_GRADIENTS[form.category] || "bg-ink text-bone";

  return (
    <Modal
      open={open}
      onClose={onClose}
      titleId="admin-event-modal-title"
      title={event ? "Edit event" : "Create event"}
      subtitle={event ? `Updating ${event.code}` : "Add a new event to the ledger"}
      maxWidth="max-w-2xl"
    >
      {activeError && (
        <div
          role="alert"
          className="mt-4 rounded border border-signal bg-signal/10 px-4 py-3 font-mono text-xs text-signal"
        >
          {activeError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2">
          <Input
            id="ev-code"
            label="Event code"
            type="text"
            value={form.code}
            onChange={(e) => updateField("code", e.target.value)}
            placeholder="CONF-2026"
          />

          <div>
            <label
              htmlFor="ev-category"
              className="block font-mono text-xs uppercase tracking-wider text-muted"
            >
              Category
            </label>
            <select
              id="ev-category"
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              className="mt-1 block w-full rounded border border-ink/25 bg-bone px-3 py-2 text-sm capitalize text-ink focus:border-signal focus:outline-none dark:border-bone/25 dark:bg-ink dark:text-bone"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <Input
              id="ev-name"
              label="Event name"
              type="text"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Summer Music Festival"
            />
          </div>

          <div className="sm:col-span-2">
            <Input
              id="ev-venue"
              label="Venue"
              type="text"
              value={form.venue}
              onChange={(e) => updateField("venue", e.target.value)}
              placeholder="National Stadium"
            />
          </div>

          <div className="sm:col-span-2">
            <Input
              id="ev-starts"
              label="Starts at"
              type="datetime-local"
              value={form.starts_at}
              onChange={(e) => updateField("starts_at", e.target.value)}
            />
          </div>

          <Input
            id="ev-price"
            label="Price ($)"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(e) => updateField("price", e.target.value)}
          />

          <Input
            id="ev-seats"
            label="Seats available"
            type="number"
            min="0"
            step="1"
            value={form.seats_available}
            onChange={(e) => updateField("seats_available", e.target.value)}
          />

          <div className="sm:col-span-2">
            <Input
              id="ev-image-url"
              label="Poster image URL (optional)"
              type="url"
              value={form.image_url}
              onChange={(e) => updateField("image_url", e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
            />
          </div>
        </div>

        {/* Live Poster Preview */}
        <div className="flex flex-col">
          <span className="font-mono text-xs uppercase tracking-wider text-muted">
            Poster preview
          </span>
          <div className="mt-1 aspect-[2/3] w-full overflow-hidden rounded border border-ink/25 bg-ink dark:border-bone/25">
            {isHttpUrl && !previewError ? (
              <img
                src={trimmedUrl}
                alt={form.name || "Event poster preview"}
                width={300}
                height={450}
                loading="lazy"
                onError={() => setPreviewError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className={`flex h-full w-full items-center justify-center p-3 text-center ${fallbackStyle}`}
              >
                <span className="font-mono text-xs uppercase tracking-wider opacity-70">
                  {previewError ? "Failed to load" : "Fallback poster"}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2.5 border-t border-ink/15 pt-4 dark:border-bone/15 sm:col-span-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {loading ? "Saving..." : event ? "Save changes" : "Create event"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
