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
      left: direction * Math.max(300, width * 0.85),
      behavior: "smooth",
    });
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[28px] font-bold leading-tight text-ink">{title}</h2>
        {onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="text-sm font-semibold text-rose transition-colors hover:text-rose-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
          >
            See all ›
          </button>
        )}
      </div>

      <div className="relative">
        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {events.map((event) => (
            <div
              key={event.id}
              className="w-[calc((100%-24px)/2)] shrink-0 snap-start md:w-[calc((100%-48px)/3)] lg:w-[calc((100%-96px)/5)]"
            >
              <PosterCard event={event} onSelect={onSelectEvent} />
            </div>
          ))}
        </div>

        {events.length > 2 && (
          <>
            <button
              type="button"
              onClick={() => scrollByDirection(-1)}
              aria-label={`Scroll ${title} left`}
              className="absolute -left-3 top-[38%] hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-ink shadow-md transition-colors hover:bg-page focus:outline-none focus-visible:ring-2 focus-visible:ring-rose lg:inline-flex"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection(1)}
              aria-label={`Scroll ${title} right`}
              className="absolute -right-3 top-[38%] hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-ink shadow-md transition-colors hover:bg-page focus:outline-none focus-visible:ring-2 focus-visible:ring-rose lg:inline-flex"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
