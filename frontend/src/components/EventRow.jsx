import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PosterCard from "./PosterCard";

export default function EventRow({ title, events, onSelectEvent, onSeeAll }) {
  const scrollerRef = useRef(null);

  if (!events || events.length === 0) return null;

  function scrollByDirection(direction) {
    if (!scrollerRef.current) return;
    const width = scrollerRef.current.clientWidth;
    scrollerRef.current.scrollBy({
      left: direction * Math.max(280, width * 0.8),
      behavior: "smooth",
    });
  }

  return (
    <section className="space-y-3.5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-extrabold tracking-tight text-txt-light dark:text-txt-dark sm:text-2xl">
          {title}
        </h2>
        <div className="flex items-center gap-2">
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="inline-flex items-center gap-1 rounded-pill px-3 py-1 text-xs font-semibold text-accent-indigo transition hover:text-accent-pink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo dark:text-brand-400"
            >
              See all
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <div className="hidden items-center gap-1.5 md:flex">
            <button
              type="button"
              onClick={() => scrollByDirection(-1)}
              aria-label={`Scroll ${title} left`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-pill border border-canvas-border bg-canvas-card text-txt-light transition hover:border-accent-indigo/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo dark:border-ink-700 dark:bg-ink-900 dark:text-txt-dark"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection(1)}
              aria-label={`Scroll ${title} right`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-pill border border-canvas-border bg-canvas-card text-txt-light transition hover:border-accent-indigo/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo dark:border-ink-700 dark:bg-ink-900 dark:text-txt-dark"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {events.map((event, idx) => (
          <div
            key={event.id}
            className="w-[calc(50%-0.5rem)] shrink-0 snap-start sm:w-[calc(33.333%-0.67rem)] lg:w-[calc(20%-0.8rem)]"
          >
            <PosterCard
              event={event}
              onSelect={onSelectEvent}
              style={{ animationDelay: `${Math.min(idx, 6) * 50}ms` }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

