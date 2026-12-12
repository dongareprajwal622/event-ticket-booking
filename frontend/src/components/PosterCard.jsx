import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Mic2, Music, Theater, Trophy } from "lucide-react";
import { useMotionPrefs } from "../motion";
import {
  CATEGORY_FALLBACK_BG,
  formatPrice,
  getDateParts,
  hasEventStarted,
} from "../utils/format";

const CATEGORY_ICONS = {
  concert: Music,
  conference: Mic2,
  sports: Trophy,
  theatre: Theater,
};

export default function PosterCard({ event, onSelect, className = "" }) {
  const [imgFailed, setImgFailed] = useState(false);
  const { prefersReduced } = useMotionPrefs();

  useEffect(() => {
    setImgFailed(false);
  }, [event.image_url]);

  const started = hasEventStarted(event.starts_at);
  const soldOut = event.seats_available <= 0;
  const fewSeats = !soldOut && !started && event.seats_available < 20;
  const { day, month } = getDateParts(event.starts_at);
  const fallbackStyle = CATEGORY_FALLBACK_BG[event.category] || "bg-surface-muted text-primary";
  const FallbackIcon = CATEGORY_ICONS[event.category] || Calendar;
  const showImage = Boolean(event.image_url) && !imgFailed;

  let statusBadge = null;
  if (started) {
    statusBadge = { label: "STARTED", toneClass: "bg-gray-800 text-white" };
  } else if (soldOut) {
    statusBadge = { label: "SOLD OUT", toneClass: "bg-gray-600 text-white" };
  } else if (fewSeats) {
    statusBadge = { label: "FEW LEFT", toneClass: "bg-accent text-white" };
  }

  return (
    <motion.button
      type="button"
      whileHover={prefersReduced ? undefined : { y: -4 }}
      transition={{ duration: 0.18 }}
      onClick={() => onSelect(event)}
      aria-label={`${event.name} — ${event.venue}, ${formatPrice(event.price)}`}
      className={`group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-muted ${className}`}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg border border-default bg-surface-strip">
        {showImage ? (
          <img
            src={event.image_url}
            alt={event.name}
            width={400}
            height={600}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            data-testid={`poster-fallback-${event.category}`}
            className={`flex h-full w-full items-center justify-center ${fallbackStyle}`}
          >
            <FallbackIcon className="h-16 w-16 opacity-80" aria-hidden="true" />
          </div>
        )}

        {/* Top-right status badge */}
        {statusBadge && (
          <span
            className={`absolute right-2.5 top-2.5 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm ${statusBadge.toneClass}`}
          >
            {statusBadge.label}
          </span>
        )}
      </div>

      <div className="pt-2.5">
        <h3 className="truncate text-sm font-bold text-primary">{event.name}</h3>
        <p className="mt-0.5 truncate text-xs text-muted">
          <span>{event.venue}</span> • {day} {month}
        </p>
        <p className="mt-1 text-sm font-bold text-primary">
          From <span>{formatPrice(event.price)}</span>
        </p>
      </div>
    </motion.button>
  );
}
