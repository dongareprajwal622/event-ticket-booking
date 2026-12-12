import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useMotionPrefs } from "../motion";
import { formatDateTime, getDateParts, hasEventStarted } from "../utils/format";
import { Button } from "./ui";

export default function AthleticHero({ events, onBook, onOpenFilters }) {
  const { prefersReduced } = useMotionPrefs();
  const [imgFailed, setImgFailed] = useState(false);

  const orderedEvents = useMemo(() => {
    const list = [...(events || [])].sort(
      (a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
    );
    const upcoming = list.filter((ev) => !hasEventStarted(ev.starts_at));
    return upcoming.length > 0 ? upcoming : list;
  }, [events]);

  const featured = orderedEvents[0] || null;
  const marqueeEvents = orderedEvents.slice(0, 8);
  const { day, month } = getDateParts(featured?.starts_at);
  const showImage = Boolean(featured?.image_url) && !imgFailed;

  useEffect(() => {
    setImgFailed(false);
  }, [featured?.image_url]);

  return (
    <section aria-label="Featured lineup in Pune" className="border-b border-bone/20">
      <div className="relative h-[85vh] min-h-[520px] w-full overflow-hidden bg-ink text-bone">
        {showImage ? (
          <img
            src={featured.image_url}
            alt={featured.name}
            width={1600}
            height={1000}
            loading="eager"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover grayscale-[20%] contrast-110"
          />
        ) : (
          <div
            data-testid="hero-fallback-block"
            className="absolute inset-0 flex items-center justify-end bg-charcoal pr-8 sm:pr-16"
          >
            <span className="font-display text-[11rem] leading-none text-bone/15 sm:text-[16rem]">
              {day}
            </span>
          </div>
        )}

        {/* Flat dark overlay rgba(14,14,14,0.55) — no gradient */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ backgroundColor: "rgba(14, 14, 14, 0.55)" }}
        />

        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-8 pt-6 sm:px-6 sm:pb-12">
          <div className="max-w-5xl">
            <span className="mb-3 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-bone/85">
              <span className="h-2 w-2 bg-signal" aria-hidden="true" />
              Pune Box Office
            </span>

            <h1 className="font-display text-poster-clamp uppercase leading-[0.86] tracking-tight text-bone">
              WHAT&apos;S ON
              <br />
              IN <span className="text-signal">PUNE</span>
            </h1>

            {featured && (
              <div className="mt-6 space-y-5 border-t border-bone/25 pt-5">
                <div className="flex items-start gap-3.5">
                  <div
                    data-testid="hero-date-block"
                    className="shrink-0 rounded-sm border border-bone/30 bg-ink/85 px-2.5 py-1.5 text-center"
                  >
                    <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-signal">
                      {month}
                    </span>
                    <span className="block font-display text-2xl leading-none text-bone">
                      {day}
                    </span>
                  </div>

                  <div className="min-w-0 font-mono">
                    <p className="truncate text-sm font-bold uppercase tracking-wide text-bone sm:text-base">
                      {featured.name}
                    </p>
                    <p className="mt-1 text-xs text-bone/85 sm:text-sm">
                      {formatDateTime(featured.starts_at)} • {featured.venue}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" size="lg" onClick={() => onBook?.(featured)}>
                    Book tickets
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <button
                    type="button"
                    onClick={onOpenFilters}
                    className="inline-flex items-center justify-center rounded border border-bone bg-transparent px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-bone transition-colors hover:bg-bone hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                  >
                    Filter lineup
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Continuous Marquee Strip directly under the hero, with orange dates */}
      {marqueeEvents.length > 0 && (
        <div
          aria-label="Upcoming events ticker"
          data-reduced-motion={prefersReduced ? "true" : "false"}
          className="overflow-hidden border-t border-bone/20 bg-ink py-3 text-bone"
        >
          {prefersReduced ? (
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-1 px-4 font-mono text-xs uppercase tracking-wider sm:px-6">
              {marqueeEvents.slice(0, 4).map((ev) => {
                const { day: evDay, month: evMonth } = getDateParts(ev.starts_at);
                return (
                  <span key={ev.id} className="inline-flex items-center gap-2">
                    <span className="text-bone">{ev.name}</span>
                    <span className="font-bold text-signal">
                      {evDay} {evMonth}
                    </span>
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="flex w-max animate-marquee whitespace-nowrap font-mono text-xs uppercase tracking-wider hover:[animation-play-state:paused]">
              {[...marqueeEvents, ...marqueeEvents].map((ev, idx) => {
                const { day: evDay, month: evMonth } = getDateParts(ev.starts_at);
                return (
                  <span key={`${ev.id}-${idx}`} className="mx-5 inline-flex items-center gap-3">
                    <span className="font-medium text-bone">{ev.name}</span>
                    <span className="font-bold text-signal">
                      {evDay} {evMonth}
                    </span>
                    <span className="text-muted" aria-hidden="true">
                      /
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
