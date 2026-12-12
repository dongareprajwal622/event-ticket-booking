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
  const { prefersReduced } = useMotionPrefs();

  useEffect(() => {
    setImgFailed(false);
  }, [event.image_url]);

  const started = hasEventStarted(event.starts_at);
  const soldOut = event.seats_available <= 0;
  const fewSeats = !soldOut && !started && event.seats_available < 20;
  const { day, month } = getDateParts(event.starts_at);
  const fallbackStyle = CATEGORY_BANNER_GRADIENTS[event.category] || "bg-ink text-bone";
  const showImage = Boolean(event.image_url) && !imgFailed;

  return (
    <motion.button
      type="button"
      layoutId={!prefersReduced ? `poster-${event.id}` : undefined}
      onClick={() => onSelect(event)}
      style={style}
      aria-label={`${event.name} — ${event.venue}, ${formatPrice(event.price)}`}
      className={`group relative block w-full overflow-hidden rounded border border-ink/25 bg-ink text-left transition-transform duration-200 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-bone dark:border-bone/25 dark:focus-visible:ring-offset-ink ${
        featured ? "aspect-[16/10]" : "aspect-[2/3]"
      } ${className}`}
    >
      {showImage ? (
        <img
          src={event.image_url}
          alt={event.name}
          width={400}
          height={600}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover grayscale-[20%] contrast-110 transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div
          data-testid={`poster-fallback-${event.category}`}
          className={`flex h-full w-full flex-col justify-between p-4 ${fallbackStyle}`}
        >
          <span className="font-mono text-xs uppercase tracking-widest text-muted">
            {event.code}
          </span>
          <span className="self-center font-display text-8xl leading-none text-signal/35">
            {day}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-bone/40">
            {event.category}
          </span>
        </div>
      )}

      {/* Flat high-contrast overlay (no gradients) */}
      <div className="pointer-events-none absolute inset-0 bg-ink/55" aria-hidden="true" />

      {/* Top row: Date badge + Price chip */}
      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <div className="rounded-sm border border-bone/25 bg-ink px-2.5 py-1 text-center text-bone">
          <span className="block font-mono text-[9px] font-bold tracking-widest text-signal">
            {month}
          </span>
          <span className="block font-display text-xl leading-none">{day}</span>
        </div>

        <span className="rounded-sm border border-ink bg-bone px-2.5 py-1 font-mono text-xs font-bold text-ink">
          {formatPrice(event.price)}
        </span>
      </div>

      {/* Rotated status stamps */}
      {soldOut && (
        <span className="absolute left-3 top-16 -rotate-3 rounded-sm border border-ink bg-signal px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
          Sold out
        </span>
      )}

      {fewSeats && (
        <span className="absolute left-3 top-16 -rotate-3 rounded-sm border border-signal bg-bone px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-signal">
          Few seats left
        </span>
      )}

      {started && (
        <span className="absolute right-3 top-12 rotate-2 rounded-sm border border-bone/30 bg-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-bone">
          Started
        </span>
      )}

      {/* Bottom text */}
      <div className="absolute inset-x-0 bottom-0 p-4 text-bone">
        <span className="font-mono text-[10px] uppercase tracking-widest text-signal">
          {event.category}
        </span>
        <h3
          className={`mt-1 font-display uppercase leading-[0.95] tracking-tight text-bone ${
            featured ? "text-2xl sm:text-3xl" : "line-clamp-2 text-xl"
          }`}
        >
          {event.name}
        </h3>
        <p className="mt-1 truncate font-mono text-[11px] text-bone/80">{event.venue}</p>
      </div>
    </motion.button>
  );
}
