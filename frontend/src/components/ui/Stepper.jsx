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
        <label
          htmlFor={id}
          className="block text-sm font-medium text-txt-light dark:text-txt-dark"
        >
          {label}
        </label>
      )}
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={!canDecrement}
          aria-label="Decrease quantity"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-canvas-border bg-canvas-light text-txt-light transition hover:bg-canvas-border/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo disabled:cursor-not-allowed disabled:opacity-40 dark:border-ink-700 dark:bg-ink-800 dark:text-txt-dark dark:hover:bg-ink-700"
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
          className="h-11 w-full rounded-2xl border border-canvas-border bg-canvas-card px-3 text-center font-display text-base font-bold text-txt-light focus:border-accent-indigo focus:outline-none focus:ring-2 focus:ring-accent-indigo/25 dark:border-ink-700 dark:bg-ink-800/80 dark:text-txt-dark dark:focus:border-accent-violet"
        />

        <button
          type="button"
          onClick={() => step(1)}
          disabled={!canIncrement}
          aria-label="Increase quantity"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-canvas-border bg-canvas-light text-txt-light transition hover:bg-canvas-border/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo disabled:cursor-not-allowed disabled:opacity-40 dark:border-ink-700 dark:bg-ink-800 dark:text-txt-dark dark:hover:bg-ink-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

