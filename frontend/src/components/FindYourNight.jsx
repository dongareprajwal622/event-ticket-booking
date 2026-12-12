import { useEffect, useMemo, useState } from "react";
import { RollingNumber } from "../motion";
import { formatDateTime, formatPrice, getDateParts } from "../utils/format";
import { MOOD_OPTIONS, getBudgetBounds, recommendEvent } from "../utils/recommendations";
import { Button, Card } from "./ui";

export default function FindYourNight({ events, onBook }) {
  const bounds = useMemo(() => getBudgetBounds(events), [events]);
  const [mood, setMood] = useState("loud");
  const [maxBudget, setMaxBudget] = useState(bounds.max);

  useEffect(() => {
    setMaxBudget(bounds.max);
  }, [bounds.max]);

  const recommendation = useMemo(
    () => recommendEvent(events, { mood, maxBudget }),
    [events, mood, maxBudget]
  );

  const recommended = recommendation?.event || null;
  const { day, month } = getDateParts(recommended?.starts_at);

  return (
    <section
      aria-labelledby="find-your-night-heading"
      className="border-y-2 border-ink bg-ink text-bone dark:border-bone"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center">
        {/* Controls */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal">
              Fast picker
            </span>
            <h2
              id="find-your-night-heading"
              className="mt-1 font-display text-4xl uppercase leading-none tracking-tight sm:text-6xl"
            >
              Find your night
            </h2>
            <p className="mt-2 max-w-md text-sm text-bone/75">
              Set the vibe and cap your ticket spend. We pull the soonest matching doors in Pune.
            </p>
          </div>

          <div className="space-y-2">
            <span className="block font-mono text-xs uppercase tracking-wider text-muted">
              1. Pick a mood
            </span>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="group" aria-label="Mood selector">
              {MOOD_OPTIONS.map((option) => {
                const active = mood === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMood(option.id)}
                    className={`rounded border p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
                      active
                        ? "border-signal bg-signal text-ink"
                        : "border-bone/25 bg-ink text-bone hover:border-bone"
                    }`}
                  >
                    <span className="block font-display text-xl uppercase leading-none">
                      {option.label}
                    </span>
                    <span
                      className={`mt-1 block font-mono text-[10px] uppercase tracking-wider ${
                        active ? "text-ink/80" : "text-muted"
                      }`}
                    >
                      {option.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="night-budget-slider"
                className="font-mono text-xs uppercase tracking-wider text-muted"
              >
                2. Max ticket budget
              </label>
              <RollingNumber
                value={formatPrice(maxBudget)}
                className="text-lg font-bold text-signal"
              />
            </div>
            <input
              id="night-budget-slider"
              type="range"
              min={bounds.min}
              max={bounds.max}
              step={1}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-signal"
            />
            <div className="flex justify-between font-mono text-[11px] text-muted">
              <span>{formatPrice(bounds.min)}</span>
              <span>{formatPrice(bounds.max)}</span>
            </div>
          </div>
        </div>

        {/* Live Recommendation Card */}
        <div className="lg:col-span-6">
          {recommended ? (
            <Card className="overflow-hidden border-2 border-bone/25 bg-bone text-ink dark:border-bone/30 dark:bg-ink dark:text-bone">
              <div className="grid grid-cols-1 sm:grid-cols-5">
                <div className="relative aspect-[4/3] bg-ink sm:col-span-2 sm:aspect-auto">
                  {recommended.image_url ? (
                    <img
                      src={recommended.image_url}
                      alt={recommended.name}
                      width={400}
                      height={500}
                      loading="lazy"
                      className="h-full w-full object-cover grayscale-[20%] contrast-110"
                    />
                  ) : (
                    <div className="flex h-full min-h-[180px] w-full items-center justify-center bg-ink text-bone">
                      <span className="font-display text-7xl text-signal">{day}</span>
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-sm bg-signal px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                    {day} {month}
                  </span>
                </div>

                <div className="flex flex-col justify-between p-5 sm:col-span-3 sm:p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-muted">
                      <span>{recommended.code}</span>
                      <span className="text-signal">{recommended.category}</span>
                    </div>
                    <h3 className="mt-2 font-display text-3xl uppercase leading-none tracking-tight">
                      {recommended.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted">
                      {recommended.venue} • {formatDateTime(recommended.starts_at)}
                    </p>
                    {recommendation.matchType === "mood_over_budget" && (
                      <p className="mt-2 font-mono text-[11px] text-signal">
                        Closest match in this mood sits slightly above {formatPrice(maxBudget)}.
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-ink/15 pt-4 dark:border-bone/15">
                    <div>
                      <span className="block font-mono text-xs text-signal">
                        {recommended.seats_available} left
                      </span>
                      <span className="font-mono text-lg font-bold">
                        {formatPrice(recommended.price)}
                      </span>
                    </div>
                    <Button variant="signal" onClick={() => onBook?.(recommended)}>
                      Grab this night
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <div className="rounded border border-bone/25 p-8 text-center">
              <p className="font-display text-2xl uppercase">All doors currently sold out.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

