import { useCallback, useEffect, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Mic2, Music, Theater, Trophy } from "lucide-react";
import { useMotionPrefs } from "../motion";
import { CATEGORY_FALLBACK_BG, formatDateTime, formatPrice } from "../utils/format";
import { Button } from "./ui";

const CATEGORY_ICONS = {
  concert: Music,
  conference: Mic2,
  sports: Trophy,
  theatre: Theater,
};

function SlideVisual({ slide, isActive = false }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [slide?.image_url]);

  const FallbackIcon = CATEGORY_ICONS[slide.category] || Calendar;
  const fallbackBg = CATEGORY_FALLBACK_BG[slide.category] || "bg-surface-muted text-primary";

  if (slide.image_url && !failed) {
    return (
      <img
        src={slide.image_url}
        alt={isActive ? slide.name : ""}
        width={1200}
        height={370}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    );
  }

  return (
    <div className={`flex h-full w-full items-center justify-center ${fallbackBg}`}>
      <FallbackIcon className="h-14 w-14 opacity-40" aria-hidden="true" />
    </div>
  );
}

export default function HeroCarousel({ events, onBook }) {
  const slides = (events || []).slice(0, 5);
  const { prefersReduced } = useMotionPrefs();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    if (activeIndex >= slides.length && slides.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, slides.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || paused || prefersReduced) return undefined;
    const id = window.setInterval(goNext, 5000);
    return () => window.clearInterval(id);
  }, [slides.length, paused, prefersReduced, goNext]);

  if (slides.length === 0) return null;

  const current = slides[activeIndex];
  const prevSlide = slides.length > 1 ? slides[(activeIndex - 1 + slides.length) % slides.length] : null;
  const nextSlide = slides.length > 1 ? slides[(activeIndex + 1) % slides.length] : null;

  function handleTouchStart(e) {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null || slides.length <= 1) return;
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    if (endX === null) return;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  }

  return (
    <section
      aria-label="Featured upcoming events"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="mx-auto mt-6 max-w-site px-6 lg:px-8"
    >
      <div className="relative flex items-stretch gap-4">
        {/* Left ~100px peeking slide on desktop */}
        {prevSlide && (
          <div
            onClick={goPrev}
            aria-hidden="true"
            className="hidden h-[370px] w-[100px] shrink-0 cursor-pointer overflow-hidden rounded-xl opacity-75 transition-opacity hover:opacity-100 lg:block"
          >
            <SlideVisual slide={prevSlide} />
          </div>
        )}

        {/* Active centered banner */}
        <div className="relative h-[260px] flex-1 overflow-hidden rounded-xl bg-neutral-900 sm:h-[320px] md:h-[370px]">
          <SlideVisual slide={current} isActive />

          {/* Bottom gradient overlay (~60% of banner height) */}
          <div
            className="absolute inset-x-0 bottom-0 flex h-[60%] flex-col justify-end px-6 py-5 text-white sm:px-8 sm:py-6"
            style={{
              background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 100%)",
            }}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0 space-y-1.5">
                <span className="inline-block rounded bg-accent px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
                  {current.category}
                </span>
                <h2 className="truncate text-lg font-bold text-white sm:text-2xl">
                  {current.name}
                </h2>
                <p className="truncate text-xs text-white/90 sm:text-sm">
                  {formatDateTime(current.starts_at)} • {current.venue} • From{" "}
                  <span className="font-semibold text-white">{formatPrice(current.price)}</span>
                </p>
              </div>
              <div className="shrink-0">
                <Button size="sm" onClick={() => onBook(current)}>
                  Book now
                </Button>
              </div>
            </div>
          </div>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-default bg-surface text-primary shadow transition-colors hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-default bg-surface text-primary shadow transition-colors hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Right ~100px peeking slide on desktop */}
        {nextSlide && (
          <div
            onClick={goNext}
            aria-hidden="true"
            className="hidden h-[370px] w-[100px] shrink-0 cursor-pointer overflow-hidden rounded-xl opacity-75 transition-opacity hover:opacity-100 lg:block"
          >
            <SlideVisual slide={nextSlide} />
          </div>
        )}
      </div>

      {/* Dots centered beneath the banner, away from overlay text */}
      {slides.length > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                idx === activeIndex ? "w-6 bg-accent" : "w-2 bg-gray-400 hover:bg-gray-600"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
