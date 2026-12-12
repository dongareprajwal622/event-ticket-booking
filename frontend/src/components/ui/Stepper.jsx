import { RollingDigit } from "../../motion";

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
        <div className="flex items-center justify-between">
          <label
            htmlFor={id}
            className="block font-mono text-xs uppercase tracking-wider text-muted"
          >
            {label}
          </label>
          <span className="font-mono text-xs text-vermilion" aria-hidden="true">
            ×<RollingDigit value={value || 0} className="ml-0.5 font-bold" />
          </span>
        </div>
      )}
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={!canDecrement}
          aria-label="Decrease quantity"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded border border-ink/30 bg-paper font-mono text-lg font-bold text-ink transition hover:border-ink hover:bg-ink hover:text-paper focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion disabled:cursor-not-allowed disabled:opacity-35 dark:border-paper/30 dark:bg-ink dark:text-paper dark:hover:border-paper dark:hover:bg-paper dark:hover:text-ink"
        >
          −
        </button>

        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full rounded border border-ink/30 bg-paper px-3 text-center font-mono text-base font-bold text-ink focus:border-vermilion focus:outline-none dark:border-paper/30 dark:bg-ink dark:text-paper"
        />

        <button
          type="button"
          onClick={() => step(1)}
          disabled={!canIncrement}
          aria-label="Increase quantity"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded border border-ink/30 bg-paper font-mono text-lg font-bold text-ink transition hover:border-ink hover:bg-ink hover:text-paper focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion disabled:cursor-not-allowed disabled:opacity-35 dark:border-paper/30 dark:bg-ink dark:text-paper dark:hover:border-paper dark:hover:bg-paper dark:hover:text-ink"
        >
          +
        </button>
      </div>
    </div>
  );
}
