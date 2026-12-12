import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useMotionPrefs } from "../motion";
import {
  CATEGORIES,
  WEEKDAYS,
  formatPrice,
  formatTimeOnly,
  getDateParts,
  getWeekdayShort,
  hasEventStarted,
} from "../utils/format";
import { Button } from "./ui";

const ROW_SPRING = { type: "spring", stiffness: 140, damping: 24 };

export default function WeekTimetable({ events, onBook }) {
  const { prefersReduced } = useMotionPrefs();
  const [selectedDay, setSelectedDay] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filtered = useMemo(() => {
    return [...(events || [])]
      .filter((ev) => {
        if (selectedDay !== "All" && getWeekdayShort(ev.starts_at) !== selectedDay) {
          return false;
        }
        if (selectedCategory !== "all" && ev.category !== selectedCategory) {
          return false;
        }
        return true;
      })
      .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());
  }, [events, selectedDay, selectedCategory]);

  const dayOptions = ["All", ...WEEKDAYS];
  const categoryOptions = ["all", ...CATEGORIES];

  return (
    <section
      aria-labelledby="week-timetable-heading"
      className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6"
    >
      <div className="flex flex-col justify-between gap-4 border-b-2 border-ink pb-5 dark:border-bone md:flex-row md:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal">
            Match &amp; stage schedule
          </span>
          <h2
            id="week-timetable-heading"
            className="mt-1 font-display text-4xl uppercase leading-none tracking-tight sm:text-6xl"
          >
            This week in Pune
          </h2>
        </div>

        {/* Category filter chips */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter timetable category">
          {categoryOptions.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded border px-3 py-1 font-mono text-xs uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
                  active
                    ? "border-ink bg-ink text-bone dark:border-bone dark:bg-bone dark:text-ink"
                    : "border-ink/25 text-muted hover:border-ink hover:text-ink dark:border-bone/25 dark:hover:border-bone dark:hover:text-bone"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Day tabs */}
      <div
        role="tablist"
        aria-label="Filter by day of week"
        className="flex gap-1.5 overflow-x-auto pb-1"
      >
        {dayOptions.map((day) => {
          const active = selectedDay === day;
          return (
            <button
              key={day}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedDay(day)}
              className={`shrink-0 rounded border px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
                active
                  ? "border-signal bg-signal text-ink"
                  : "border-ink/20 bg-bone text-ink hover:border-ink dark:border-bone/20 dark:bg-ink dark:text-bone dark:hover:border-bone"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Timetable rows */}
      {filtered.length === 0 ? (
        <div className="rounded border border-ink/20 p-8 text-center dark:border-bone/20">
          <p className="font-display text-2xl uppercase">Nothing slated for {selectedDay}.</p>
          <p className="mt-1 text-sm text-muted">
            Switch days or clear the category chip to see the rest of the week.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-ink/15 border-y border-ink/20 dark:divide-bone/15 dark:border-bone/20">
          {filtered.slice(0, 7).map((event) => {
            const started = hasEventStarted(event.starts_at);
            const soldOut = event.seats_available <= 0;
            const disabled = started || soldOut;
            const { day: evDay, month } = getDateParts(event.starts_at);
            const time = formatTimeOnly(event.starts_at);
            const weekday = getWeekdayShort(event.starts_at);

            return (
              <motion.div
                key={event.id}
                layout={!prefersReduced}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={ROW_SPRING}
                className="grid grid-cols-1 items-center gap-3 py-4 will-change-transform md:grid-cols-12 md:gap-4"
              >
                <div className="flex items-center gap-3 font-mono text-xs uppercase text-muted md:col-span-3">
                  <span className="rounded border border-ink/25 px-2 py-1 font-bold text-ink dark:border-bone/25 dark:text-bone">
                    {weekday} {evDay} {month}
                  </span>
                  <span className="font-bold text-ink dark:text-bone">{time || "TBA"}</span>
                </div>

                <div className="md:col-span-4">
                  <h3 className="font-display text-2xl uppercase leading-tight text-ink dark:text-bone">
                    {event.name}
                  </h3>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    {event.category} • {event.code}
                  </p>
                </div>

                <div className="text-sm font-medium text-ink/80 dark:text-bone/80 md:col-span-2">
                  {event.venue}
                </div>

                <div className="flex items-center justify-between gap-3 md:col-span-3 md:justify-end">
                  <div className="text-left md:text-right">
                    <span className="block font-mono text-xs font-bold text-signal">
                      {soldOut ? "Sold out" : `${event.seats_available} left`}
                    </span>
                    <span className="block font-mono text-xs text-muted">
                      {formatPrice(event.price)}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant={disabled ? "secondary" : "primary"}
                    disabled={disabled}
                    onClick={() => onBook?.(event)}
                  >
                    {started ? "Started" : soldOut ? "Sold out" : "Book"}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}

