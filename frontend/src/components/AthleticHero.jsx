import { ArrowUpRight } from "lucide-react";
import { useMotionPrefs } from "../motion";
import { formatDateTime, formatPrice, getDateParts } from "../utils/format";
import { Button } from "./ui";

export default function AthleticHero({ events, onBook, onOpenFilters }) {
  const { prefersReduced } = useMotionPrefs();
  const featured = events?.[0] || null;
  const marqueeEvents = (events || []).slice(0, 8);
  const { day } = getDateParts(featured?.starts_at);

  return (
    <section aria-label="Featured lineup in Pune" className="border-b-2 border-ink dark:border-bone">
      <div className="relative min-h-[70vh] w-full overflow-hidden bg-ink text-bone sm:min-h-[78vh]">
        {featured?.image_url ? (
          <img
            src={featured.image_url}
            alt={featured.name}
            width={1600}
            height={1000}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover grayscale-[25%] contrast-110"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-end bg-ink pr-8">
            <span className="font-display text-[14rem] leading-none text-bone/10">{day}</span>
          </div>
        )}

        {/* Flat high-contrast overlay (no gradients) */}
        <div className="absolute inset-0 bg-ink/60" aria-hidden="true" />

        <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-between px-4 py-10 sm:min-h-[78vh] sm:px-6 sm:py-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-sm border border-bone/30 bg-ink/80 px-3 py-1 font-mono text-xs uppercase tracking-[0.2em] text-bone">
              <span className="h-2 w-2 bg-signal" aria-hidden="true" />
              Pune Box Office • Live Doors
            </span>
            <button
              type="button"
              onClick={onOpenFilters}
              className="rounded border border-bone/40 bg-ink/80 px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-bone transition-colors hover:border-signal hover:text-signal focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
            >
              Filter lineup
            </button>
          </div>

          <div className="my-auto py-8">
            <h1 className="font-display text-poster-clamp uppercase leading-[0.88] tracking-tight text-bone">
              WHAT&apos;S ON
              <br />
              IN <span className="text-signal">PUNE</span>
            </h1>
          </div>

          {featured && (
            <div className="flex flex-col justify-between gap-4 border-t border-bone/25 pt-5 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-signal">
                  Next headline poster • {featured.code}
                </span>
                <p className="mt-1 font-display text-2xl uppercase tracking-tight text-bone sm:text-4xl">
                  {featured.name}
                </p>
                <p className="mt-1 font-mono text-xs text-bone/80">
                  {featured.venue} • {formatDateTime(featured.starts_at)} •{" "}
                  {formatPrice(featured.price)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="signal" size="lg" onClick={() => onBook?.(featured)}>
                  Lock seats
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Continuous Marquee Strip (pauses / stays static under prefers-reduced-motion) */}
      {marqueeEvents.length > 0 && (
        <div
          aria-label="Upcoming events ticker"
          data-reduced-motion={prefersReduced ? "true" : "false"}
          className="overflow-hidden border-t border-ink/20 bg-signal py-2.5 text-ink dark:border-bone/20"
        >
          {prefersReduced ? (
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-1 px-4 font-mono text-xs font-bold uppercase tracking-wider sm:px-6">
              {marqueeEvents.slice(0, 4).map((ev) => (
                <span key={ev.id}>
                  {ev.name} • {getDateParts(ev.starts_at).day} {getDateParts(ev.starts_at).month}
                </span>
              ))}
            </div>
          ) : (
            <div className="flex w-max animate-marquee whitespace-nowrap font-mono text-xs font-bold uppercase tracking-wider hover:[animation-play-state:paused]">
              {[...marqueeEvents, ...marqueeEvents].map((ev, idx) => {
                const { day: evDay, month } = getDateParts(ev.starts_at);
                return (
                  <span key={`${ev.id}-${idx}`} className="mx-5 inline-flex items-center gap-3">
                    <span>{ev.name}</span>
                    <span className="rounded-sm bg-ink px-1.5 py-0.5 text-[10px] text-bone">
                      {evDay} {month}
                    </span>
                  </span>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

