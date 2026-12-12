import { useEffect, useRef, useState } from "react";
import { CalendarClock, ChevronLeft, ChevronRight, MapPin, Sparkles } from "lucide-react";
import { CATEGORY_BANNER_GRADIENTS, formatDateTime, formatPrice } from "../utils/format";
import { Badge, Button } from "./ui";

export default function HeroCarousel({ events, onBook }) {
  const slides = events.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState({});
  const touchStartX = useRef(null);

  useEffect(() => {
    if (activeIndex >= slides.length && slides.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || paused) return undefined;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReducedMotion) return undefined;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  if (slides.length === 0) return null;

  const prevIndex = (activeIndex - 1 + slides.length) % slides.length;
  const nextIndex = (activeIndex + 1) % slides.length;
  const current = slides[activeIndex];
  const prevSlide = slides[prevIndex];
  const nextSlide = slides[nextIndex];

  function goPrev() {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }

  function handleTouchStart(e) {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  }

  function handleKeyDown(e) {
    if (e.key === "ArrowLeft") goPrev();
    if (e.key === "ArrowRight") goNext();
  }

  const renderBackdrop = (slide) => {
    const showImg = Boolean(slide.image_url) && !failedImages[slide.id];
    const fallback = CATEGORY_BANNER_GRADIENTS[slide.category] || "bg-brand-gradient";
    if (showImg) {
      return (
        <img
          src={slide.image_url}
          alt={slide.name}
          onError={() => setFailedImages((prev) => ({ ...prev, [slide.id]: true }))}
          className="h-full w-full object-cover"
        />
      );
    }
    return <div className={`h-full w-full ${fallback}`} />;
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured upcoming events"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      className="relative overflow-hidden py-4 focus:outline-none sm:py-6"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6">
        {/* Left peek preview on larger screens */}
        {slides.length > 1 && (
          <div
            aria-hidden="true"
            onClick={goPrev}
            className="hidden h-72 w-14 shrink-0 cursor-pointer overflow-hidden rounded-2xl opacity-45 transition hover:opacity-75 lg:block xl:w-20"
          >
            {renderBackdrop(prevSlide)}
          </div>
        )}

        {/* Active banner */}
        <div className="relative h-72 w-full flex-1 overflow-hidden rounded-3xl border border-canvas-border bg-ink-900 shadow-glass-dark dark:border-ink-700/80 sm:h-80 md:h-96">
          {renderBackdrop(current)}

          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/95 via-ink-950/65 to-ink-950/20" />

          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="pink" className="bg-ink-950/60 capitalize backdrop-blur-md">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {current.category}
                </Badge>
                <span className="rounded-pill bg-ink-950/60 px-3 py-0.5 font-display text-xs font-bold text-txt-dark backdrop-blur-md">
                  From {formatPrice(current.price)}
                </span>
              </div>

              <h2 className="font-display text-2xl font-extrabold tracking-tight text-txt-dark sm:text-4xl">
                {current.name}
              </h2>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-txt-dark/85 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-accent-pink" aria-hidden="true" />
                  {current.venue}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="h-4 w-4 text-accent-indigo" aria-hidden="true" />
                  {formatDateTime(current.starts_at)}
                </span>
              </div>

              <div className="pt-1">
                <Button onClick={() => onBook(current)} size="md">
                  Book now
                </Button>
              </div>
            </div>
          </div>

          {/* Left / Right arrows */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-pill bg-ink-950/60 text-txt-dark backdrop-blur-md transition hover:bg-ink-950/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-pill bg-ink-950/60 text-txt-dark backdrop-blur-md transition hover:bg-ink-950/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}

          {/* Dot indicators */}
          {slides.length > 1 && (
            <div className="absolute bottom-4 right-5 flex items-center gap-2">
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`h-2 rounded-pill transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink ${
                      isActive ? "w-6 bg-brand-gradient" : "w-2 bg-txt-dark/45 hover:bg-txt-dark/80"
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Right peek preview on larger screens */}
        {slides.length > 1 && (
          <div
            aria-hidden="true"
            onClick={goNext}
            className="hidden h-72 w-14 shrink-0 cursor-pointer overflow-hidden rounded-2xl opacity-45 transition hover:opacity-75 lg:block xl:w-20"
          >
            {renderBackdrop(nextSlide)}
          </div>
        )}
      </div>
    </section>
  );
}

