import { useEffect, useState } from "react";
import { Drama, MapPin, Mic2, Music, Trophy } from "lucide-react";
import {
  CATEGORY_BANNER_GRADIENTS,
  formatPrice,
  getDateParts,
  hasEventStarted,
} from "../utils/format";

const CATEGORY_ICONS = {
  concert: Music,
  conference: Mic2,
  sports: Trophy,
  theatre: Drama,
};

export default function PosterCard({ event, onSelect, className = "", style }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [event.image_url]);

  const started = hasEventStarted(event.starts_at);
  const soldOut = event.seats_available <= 0;
  const fewSeats = !soldOut && !started && event.seats_available < 20;
  const { day, month } = getDateParts(event.starts_at);
  const CategoryIcon = CATEGORY_ICONS[event.category] || Music;
  const fallbackGradient = CATEGORY_BANNER_GRADIENTS[event.category] || "bg-brand-gradient";
  const showImage = Boolean(event.image_url) && !imgFailed;

  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      style={style}
      aria-label={`${event.name} — ${event.venue}, ${formatPrice(event.price)}`}
      className={`group relative block aspect-[2/3] w-full overflow-hidden rounded-2xl border border-canvas-border bg-ink-900 text-left shadow-glass transition-all duration-300 hover:-translate-y-1 hover:border-accent-violet/60 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-light dark:border-ink-700/80 dark:shadow-glass-dark dark:focus-visible:ring-offset-ink-950 animate-fade-in-up ${className}`}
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
          className={`flex h-full w-full items-center justify-center ${fallbackGradient}`}
        >
          <CategoryIcon
            className="h-20 w-20 text-txt-dark/35 transition-transform duration-500 group-hover:scale-110"
            aria-hidden="true"
          />
        </div>
      )}

      {/* Dark gradient overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-ink-950/30" />

      {/* Top row: Date badge + Price chip */}
      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <div className="flex w-11 flex-col items-center rounded-xl bg-ink-950/75 py-1 text-center backdrop-blur-md ring-1 ring-inset ring-txt-dark/15">
          <span className="text-[9px] font-bold tracking-widest text-accent-pink">{month}</span>
          <span className="font-display text-base font-extrabold leading-tight text-txt-dark">
            {day}
          </span>
        </div>

        <span className="rounded-pill bg-brand-gradient px-2.5 py-1 font-display text-xs font-extrabold text-txt-dark shadow-glow">
          {formatPrice(event.price)}
        </span>
      </div>

      {/* Status ribbons */}
      {soldOut && (
        <span className="absolute left-3 top-16 rounded-pill bg-tone-rose px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-txt-dark shadow-glow">
          Sold out
        </span>
      )}

      {fewSeats && (
        <span className="absolute left-3 top-16 rounded-pill bg-tone-amber px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ink-950 shadow-sm">
          Few seats left
        </span>
      )}

      {started && (
        <span className="absolute right-3 top-12 rounded-pill bg-ink-950/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-txt-mutedDark ring-1 ring-inset ring-txt-dark/20 backdrop-blur-sm">
          Started
        </span>
      )}

      {/* Bottom text overlay */}
      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
        <span className="inline-block rounded-pill bg-txt-dark/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-txt-dark backdrop-blur-sm">
          {event.category}
        </span>
        <h3 className="mt-1.5 line-clamp-2 font-display text-sm font-extrabold leading-snug text-txt-dark sm:text-base">
          {event.name}
        </h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-txt-dark/80">
          <MapPin className="h-3 w-3 shrink-0 text-accent-pink" aria-hidden="true" />
          <span className="truncate">{event.venue}</span>
        </p>
      </div>
    </button>
  );
}

