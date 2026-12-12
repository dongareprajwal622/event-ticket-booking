import { Children, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMotionPrefs } from "./useMotionPrefs";

export default function HorizontalScrollSection({ header, children }) {
  const { prefersReduced } = useMotionPrefs();
  const scrollerRef = useRef(null);
  const items = Children.toArray(children);

  if (items.length === 0) return null;

  function scrollByDirection(direction) {
    if (!scrollerRef.current) return;
    const width = scrollerRef.current.clientWidth;
    scrollerRef.current.scrollBy({
      left: direction * Math.max(280, width * 0.8),
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }

  return (
    <section
      data-horizontal-mode="native"
      data-reduced-motion={prefersReduced ? "true" : "false"}
      className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-6"
    >
      <div className="flex items-end justify-between gap-4">
        <div className="flex-1">{header}</div>
        <div className="hidden items-center gap-1.5 md:flex">
          <button
            type="button"
            onClick={() => scrollByDirection(-1)}
            aria-label="Scroll section left"
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-ink/25 bg-bone text-ink transition-colors hover:border-signal hover:text-signal dark:border-bone/25 dark:bg-ink dark:text-bone dark:hover:border-signal dark:hover:text-signal"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection(1)}
            aria-label="Scroll section right"
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-ink/25 bg-bone text-ink transition-colors hover:border-signal hover:text-signal dark:border-bone/25 dark:bg-ink dark:text-bone dark:hover:border-signal dark:hover:text-signal"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((child, idx) => (
          <div
            key={child.key ?? idx}
            className="w-[calc(50%-0.5rem)] shrink-0 snap-start sm:w-[calc(33.333%-0.67rem)] lg:w-[calc(20%-0.8rem)]"
          >
            {child}
          </div>
        ))}
      </div>
    </section>
  );
}
