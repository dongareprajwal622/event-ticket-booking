import { Minus, Plus } from "lucide-react";

export default function Stepper({ id, label, value, min = 1, max, onChange }) {
  const numeric = Number(value);
  const canDecrement = Number.isFinite(numeric) && numeric > min;
  const canIncrement = Number.isFinite(numeric) && (max === undefined || numeric < max);

  function step(delta) {
    const base = Number.isInteger(numeric) ? numeric : min;
    const next = Math.max(min, max !== undefined ? Math.min(max, base + delta) : base + delta);
    onChange(String(next));
  }

  return (
    <div>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-primary">
          {label}
        </label>
      )}
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={!canDecrement}
          aria-label="Decrease quantity"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-default bg-surface text-primary transition-colors hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>

        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-full rounded-md border border-default bg-white px-3 text-center text-sm font-semibold text-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />

        <button
          type="button"
          onClick={() => step(1)}
          disabled={!canIncrement}
          aria-label="Increase quantity"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-default bg-surface text-primary transition-colors hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
