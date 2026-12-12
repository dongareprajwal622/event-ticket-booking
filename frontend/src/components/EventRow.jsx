import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Reveal } from "../motion";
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
    <section className="space-y-4 border-t border-ink/15 pt-8 dark:border-bone/15">
      <div className="flex items-end justify-between gap-4">
        <Reveal
          text={title}
          as="h2"
          className="font-display text-3xl uppercase tracking-tight text-ink dark:text-bone sm:text-4xl"
        />
        <div className="flex items-center gap-3">
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="font-mono text-xs font-bold uppercase tracking-wider text-signal underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
            >
              See all →
            </button>
          )}
          <div className="hidden items-center gap-1.5 md:flex">
            <button
              type="button"
              onClick={() => scrollByDirection(-1)}
              aria-label={`Scroll ${title} left`}
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-ink/25 bg-bone text-ink transition-colors hover:border-signal hover:text-signal dark:border-bone/25 dark:bg-ink dark:text-bone"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection(1)}
              aria-label={`Scroll ${title} right`}
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-ink/25 bg-bone text-ink transition-colors hover:border-signal hover:text-signal dark:border-bone/25 dark:bg-ink dark:text-bone"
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
        {events.map((event) => (
          <div
            key={event.id}
            className="w-[calc(50%-0.5rem)] shrink-0 snap-start sm:w-[calc(33.333%-0.67rem)] lg:w-[calc(20%-0.8rem)]"
          >
            <PosterCard event={event} onSelect={onSelectEvent} />
          </div>
        ))}
      </div>
    </section>
  );
}
