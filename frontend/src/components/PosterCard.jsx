import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useMotionPrefs } from "../motion";
import {
  CATEGORY_BANNER_GRADIENTS,
  formatPrice,
  getDateParts,
  hasEventStarted,
} from "../utils/format";

export default function PosterCard({
  event,
  onSelect,
  featured = false,
  className = "",
  style,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const [cursor, setCursor] = useState({ active: false, x: 0, y: 0 });
  const { prefersReduced } = useMotionPrefs();

  useEffect(() => {
    setImgFailed(false);
  }, [event.image_url]);

  const started = hasEventStarted(event.starts_at);
  const soldOut = event.seats_available <= 0;
  const fewSeats = !soldOut && !started && event.seats_available < 20;
  const { day, month } = getDateParts(event.starts_at);
  const fallbackStyle = CATEGORY_BANNER_GRADIENTS[event.category] || "bg-ink text-paper";
  const showImage = Boolean(event.image_url) && !imgFailed;

  function handleMouseMove(e) {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setCursor({
      active: true,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }

  return (
    <motion.button
      type="button"
      layoutId={!prefersReduced ? `poster-${event.id}` : undefined}
      onClick={() => onSelect(event)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCursor((c) => ({ ...c, active: false }))}
      style={style}
      aria-label={`${event.name} — ${event.venue}, ${formatPrice(event.price)}`}
      className={`group relative block w-full overflow-hidden rounded-md border border-ink/25 bg-ink text-left transition-colors duration-200 hover:border-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:ring-offset-2 focus-visible:ring-offset-paper dark:border-paper/25 dark:hover:border-paper dark:focus-visible:ring-offset-ink ${
        featured ? "aspect-[4/5] sm:aspect-[16/11]" : "aspect-[2/3]"
      } ${className}`}
    >
      {showImage ? (
        <img
          src={event.image_url}
          alt={event.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          data-testid={`poster-fallback-${event.category}`}
          className={`flex h-full w-full flex-col justify-between p-4 ${fallbackStyle}`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 80 80"
            fill="none"
            className="h-12 w-12 opacity-35"
          >
            <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="1.5" />
            <path d="M16 40H64M40 16V64" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span className="font-display text-2xl font-black italic opacity-20">
            {event.category}
          </span>
        </div>
      )}

      {/* Editorial ink vignette for legible typography */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/20" />

      {/* Top row: Oversized date numeral + mono price */}
      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <div className="rounded border border-paper/30 bg-ink/85 px-2.5 py-1 text-center text-paper">
          <span className="block font-mono text-[9px] font-bold tracking-widest text-vermilion">
            {month}
          </span>
          <span className="block font-display text-2xl font-black leading-none">{day}</span>
        </div>

        <span className="rounded border border-paper/30 bg-paper px-2 py-1 font-mono text-xs font-bold text-ink">
          {formatPrice(event.price)}
        </span>
      </div>

      {/* Rotated stamp stickers */}
      {soldOut && (
        <span className="absolute left-3 top-20 -rotate-3 rounded-sm border border-paper bg-vermilion px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-paper">
          Sold out
        </span>
      )}

      {fewSeats && (
        <span className="absolute left-3 top-20 rotate-2 rounded-sm border border-ink bg-paper px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
          Few seats left
        </span>
      )}

      {started && (
        <span className="absolute right-3 top-14 -rotate-2 rounded-sm border border-paper/40 bg-ink/90 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-paper">
          Started
        </span>
      )}

      {/* Desktop cursor-follow Book label */}
      {!soldOut && !started && cursor.active && !prefersReduced && (
        <span
          aria-hidden="true"
          style={{
            transform: `translate3d(${cursor.x + 12}px, ${cursor.y - 16}px, 0)`,
          }}
          className="pointer-events-none absolute left-0 top-0 z-20 hidden rounded-sm border border-ink bg-vermilion px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-paper will-change-transform md:inline-block"
        >
          Book →
        </span>
      )}

      {/* Overlapping bottom editorial copy */}
      <div className="absolute inset-x-0 bottom-0 p-3.5 text-paper sm:p-4">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-paper/75">
          <span>{event.category}</span>
          <span>{event.code}</span>
        </div>
        <h3
          className={`mt-1 font-display font-bold leading-tight tracking-tight text-paper ${
            featured ? "text-xl sm:text-3xl" : "line-clamp-2 text-base sm:text-lg"
          }`}
        >
          {event.name}
        </h3>
        <p className="mt-1 truncate font-sans text-xs text-paper/80">{event.venue}</p>
        {!soldOut && !started && event.seats_available <= 5 && (
          <p className="mt-1 font-mono text-[10px] text-vermilion">
            Only {event.seats_available} left. Don&apos;t overthink it.
          </p>
        )}
      </div>
    </motion.button>
  );
}
