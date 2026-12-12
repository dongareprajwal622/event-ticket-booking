import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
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
  const fallbackStyle = CATEGORY_BANNER_GRADIENTS[event.category] || "bg-ink text-paper";
  const showImage = Boolean(event.image_url) && !imgFailed;

  return (
    <motion.button
      type="button"
      layoutId={!prefersReduced ? `poster-${event.id}` : undefined}
      onClick={() => onSelect(event)}
      style={style}
      aria-label={`${event.name} — ${event.venue}, ${formatPrice(event.price)}`}
      className={`group relative block w-full overflow-hidden rounded-xl border border-ink/15 bg-ink text-left shadow-editorial transition-all duration-300 hover:-translate-y-1 hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:ring-offset-2 focus-visible:ring-offset-paper dark:border-paper/15 dark:focus-visible:ring-offset-ink ${
        featured ? "aspect-[16/10]" : "aspect-[2/3]"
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
          <span className="font-mono text-xs uppercase tracking-widest opacity-60">
            {event.code}
          </span>
          <span className="font-display text-2xl font-bold italic opacity-30">
            {event.category}
          </span>
        </div>
      )}

      {/* Smooth dark vignette for legible overlay text */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/15" />

      {/* Top row: Date badge + Price chip */}
      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <div className="rounded-md bg-ink/85 px-2.5 py-1 text-center text-paper backdrop-blur-sm">
          <span className="block font-mono text-[9px] font-bold tracking-widest text-vermilion">
            {month}
          </span>
          <span className="block font-display text-lg font-bold leading-none">{day}</span>
        </div>

        <span className="rounded-md bg-surface px-2.5 py-1 font-mono text-xs font-bold text-ink shadow-sm">
          {formatPrice(event.price)}
        </span>
      </div>

      {/* Status stamps */}
      {soldOut && (
        <span className="absolute left-3 top-16 rounded-sm bg-vermilion px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-paper">
          Sold out
        </span>
      )}

      {fewSeats && (
        <span className="absolute left-3 top-16 rounded-sm bg-surface px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-vermilion shadow-sm">
          Few seats left
        </span>
      )}

      {started && (
        <span className="absolute right-3 top-12 rounded-sm bg-ink/85 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-paper">
          Started
        </span>
      )}

      {/* Bottom text */}
      <div className="absolute inset-x-0 bottom-0 p-4 text-paper">
        <span className="font-mono text-[10px] uppercase tracking-widest text-paper/75">
          {event.category}
        </span>
        <h3
          className={`mt-1 font-display font-bold leading-snug tracking-tight text-paper ${
            featured ? "text-xl sm:text-2xl" : "line-clamp-2 text-base"
          }`}
        >
          {event.name}
        </h3>
        <p className="mt-1 flex items-center gap-1 truncate font-sans text-xs text-paper/80">
          <MapPin className="h-3 w-3 shrink-0 text-vermilion" aria-hidden="true" />
          <span className="truncate">{event.venue}</span>
        </p>
      </div>
    </motion.button>
  );
}
