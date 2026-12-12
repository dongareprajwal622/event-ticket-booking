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
        <label htmlFor={id} className="block text-sm font-medium text-gray-900 dark:text-gray-100">
          {label}
        </label>
      )}
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={!canDecrement}
          aria-label="Decrease quantity"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-900 transition-colors hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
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
          className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-center text-sm font-semibold text-gray-900 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/20"
        />

        <button
          type="button"
          onClick={() => step(1)}
          disabled={!canIncrement}
          aria-label="Increase quantity"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-900 transition-colors hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
