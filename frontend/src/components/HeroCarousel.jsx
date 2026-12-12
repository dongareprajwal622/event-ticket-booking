import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CATEGORY_BANNER_GRADIENTS, formatDateTime, formatPrice, getDateParts } from "../utils/format";
import { Badge, Button } from "./ui";

export default function HeroCarousel({ events, onBook }) {
  const slides = events.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (activeIndex >= slides.length && slides.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, slides.length]);

  if (slides.length === 0) return null;

  const current = slides[activeIndex];
  const fallback = CATEGORY_BANNER_GRADIENTS[current.category] || "bg-ink text-bone";
  const { day } = getDateParts(current.starts_at);

  function goPrev() {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }

  return (
    <section aria-label="Featured upcoming events" className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
      <div className="relative h-72 overflow-hidden rounded border border-ink/25 bg-ink sm:h-96">
        {current.image_url ? (
          <img
            src={current.image_url}
            alt={current.name}
            width={1280}
            height={640}
            loading="lazy"
            className="h-full w-full object-cover grayscale-[20%] contrast-110"
          />
        ) : (
          <div className={`flex h-full w-full items-center justify-center ${fallback}`}>
            <span className="font-display text-8xl text-bone/25">{day}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-ink/60" />
        <div className="absolute inset-0 flex flex-col justify-end p-6 text-bone sm:p-8">
          <div className="flex items-center gap-2">
            <Badge tone="signal">{current.category}</Badge>
            <span className="font-mono text-xs">{formatPrice(current.price)}</span>
          </div>
          <h2 className="mt-2 font-display text-3xl uppercase sm:text-5xl">{current.name}</h2>
          <p className="mt-1 font-mono text-xs text-bone/80">
            {current.venue} • {formatDateTime(current.starts_at)}
          </p>
          <div className="mt-3">
            <Button variant="signal" onClick={() => onBook(current)}>
              Book now
            </Button>
          </div>
        </div>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded border border-bone/40 bg-ink/85 p-2 text-bone"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-bone/40 bg-ink/85 p-2 text-bone"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="absolute bottom-4 right-5 flex items-center gap-2">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-sm transition-all ${
                    idx === activeIndex ? "w-6 bg-signal" : "w-2 bg-bone/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
