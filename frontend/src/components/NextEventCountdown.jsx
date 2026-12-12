import { useEffect, useMemo, useState } from "react";
import { RollingNumber } from "../motion";
import { formatDateTime, hasEventStarted } from "../utils/format";
import { Button } from "./ui";

function getTimeLeftParts(startsAt) {
  const diffMs = Math.max(0, new Date(startsAt).getTime() - Date.now());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

export default function NextEventCountdown({ events, onBook }) {
  const nextEvent = useMemo(() => {
    return [...(events || [])]
      .filter((ev) => !hasEventStarted(ev.starts_at))
      .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())[0];
  }, [events]);

  const [parts, setParts] = useState(() =>
    nextEvent ? getTimeLeftParts(nextEvent.starts_at) : null
  );

  useEffect(() => {
    if (!nextEvent) {
      setParts(null);
      return undefined;
    }
    setParts(getTimeLeftParts(nextEvent.starts_at));
    const timer = window.setInterval(() => {
      setParts(getTimeLeftParts(nextEvent.starts_at));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [nextEvent]);

  if (!nextEvent || !parts) return null;

  const soldOut = nextEvent.seats_available <= 0;

  return (
    <section
      aria-label="Countdown to next upcoming event"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6"
    >
      <div className="flex flex-col justify-between gap-6 rounded border-2 border-ink bg-bone p-6 dark:border-bone dark:bg-ink sm:p-8 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal">
            Doors open next • {nextEvent.code}
          </span>
          <h2 className="font-display text-3xl uppercase leading-none tracking-tight sm:text-5xl">
            {nextEvent.name}
          </h2>
          <p className="font-mono text-xs text-muted">
            {nextEvent.venue} • {formatDateTime(nextEvent.starts_at)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="grid grid-cols-4 gap-3 text-center">
            {[
              { label: "Days", value: parts.days },
              { label: "Hrs", value: parts.hours },
              { label: "Min", value: parts.minutes },
              { label: "Sec", value: parts.seconds },
            ].map((slot) => (
              <div
                key={slot.label}
                className="min-w-[60px] rounded border border-ink/25 bg-ink/5 px-2 py-2 dark:border-bone/25 dark:bg-bone/5"
              >
                <RollingNumber value={slot.value} className="text-2xl font-bold sm:text-3xl" />
                <span className="mt-1 block font-mono text-[10px] uppercase tracking-widest text-muted">
                  {slot.label}
                </span>
              </div>
            ))}
          </div>

          <Button
            variant={soldOut ? "secondary" : "signal"}
            disabled={soldOut}
            onClick={() => onBook?.(nextEvent)}
          >
            {soldOut ? "Sold out" : "Book next"}
          </Button>
        </div>
      </div>
    </section>
  );
}

