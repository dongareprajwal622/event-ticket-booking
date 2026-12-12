import { CalendarClock, Drama, MapPin, Mic2, Music, Trophy } from "lucide-react";
import {
  CATEGORY_BANNER_GRADIENTS,
  CATEGORY_STYLES,
  formatDateTime,
  formatPrice,
  getDateParts,
  hasEventStarted,
} from "../utils/format";
import { Badge, Button, Card } from "./ui";

const CATEGORY_ICONS = {
  concert: Music,
  conference: Mic2,
  sports: Trophy,
  theatre: Drama,
};

export default function EventCard({ event, onBook, style }) {
  const started = hasEventStarted(event.starts_at);
  const soldOut = event.seats_available <= 0;
  const disabled = started || soldOut;

  let buttonLabel = "Book";
  if (started) buttonLabel = "Event started";
  else if (soldOut) buttonLabel = "Sold out";

  const CategoryIcon = CATEGORY_ICONS[event.category] || Music;
  const bannerGradient = CATEGORY_BANNER_GRADIENTS[event.category] || "bg-brand-gradient";
  const badgeStyle = CATEGORY_STYLES[event.category] || "bg-ink-800/40 text-txt-dark ring-txt-dark/30";
  const { day, month } = getDateParts(event.starts_at);

  // Use 100 seats as visual baseline for fill percentage when total capacity isn't stored.
  const seatPercent = Math.min(100, Math.max(0, event.seats_available));
  let barColor = "bg-tone-emerald";
  if (event.seats_available === 0 || event.seats_available <= 5) {
    barColor = "bg-tone-rose";
  } else if (event.seats_available < 20) {
    barColor = "bg-tone-amber";
  }

  return (
    <Card
      hoverLift
      style={style}
      className="group flex flex-col justify-between overflow-hidden animate-fade-in-up"
    >
      <div>
        {/* Category Gradient Banner */}
        <div className={`relative h-32 overflow-hidden p-4 ${bannerGradient}`}>
          <CategoryIcon
            className="absolute -bottom-3 -right-3 h-28 w-28 text-txt-dark/20 transition-transform duration-300 group-hover:scale-110"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-start justify-between gap-2">
            <span className="rounded-pill bg-ink-950/35 px-2.5 py-0.5 font-mono text-xs font-semibold text-txt-dark backdrop-blur-sm">
              {event.code}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset backdrop-blur-sm ${badgeStyle}`}
            >
              <CategoryIcon className="h-3 w-3" aria-hidden="true" />
              {event.category}
            </span>
          </div>

          {soldOut && (
            <span className="absolute left-0 top-12 z-20 -rotate-12 bg-tone-rose px-6 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-txt-dark shadow-glow">
              Sold out
            </span>
          )}

          {!soldOut && started && (
            <span className="absolute bottom-3 left-4 z-10 rounded-pill bg-ink-950/60 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-txt-dark backdrop-blur-sm">
              Started
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-5">
          <div className="flex items-start gap-3.5">
            {/* Date block */}
            <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-2xl border border-canvas-border bg-canvas-light py-2 text-center dark:border-ink-700 dark:bg-ink-800/80">
              <span className="text-[10px] font-bold tracking-widest text-accent-pink">
                {month}
              </span>
              <span className="font-display text-xl font-extrabold leading-tight text-txt-light dark:text-txt-dark">
                {day}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-bold tracking-tight text-txt-light dark:text-txt-dark">
                {event.name}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-txt-mutedLight dark:text-txt-mutedDark">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-accent-indigo" aria-hidden="true" />
                <span className="truncate">{event.venue}</span>
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-txt-mutedLight dark:text-txt-mutedDark">
                <CalendarClock className="h-3.5 w-3.5 shrink-0 text-accent-violet" aria-hidden="true" />
                <span>{formatDateTime(event.starts_at)}</span>
              </p>
            </div>
          </div>

          {/* Seats progress bar */}
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-txt-mutedLight dark:text-txt-mutedDark">
                Availability
              </span>
              <Badge tone={soldOut ? "rose" : event.seats_available < 20 ? "amber" : "emerald"}>
                {event.seats_available} seats left
              </Badge>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-pill bg-canvas-border/70 dark:bg-ink-800">
              <div
                className={`h-full rounded-pill transition-all duration-300 ${barColor}`}
                style={{ width: `${seatPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-canvas-border/70 px-5 py-4 dark:border-ink-800">
        <div>
          <span className="block text-[11px] font-medium uppercase tracking-wider text-txt-mutedLight dark:text-txt-mutedDark">
            Per ticket
          </span>
          <span className="mt-0.5 inline-flex rounded-pill bg-brand-gradient px-3 py-0.5 font-display text-base font-extrabold text-txt-dark shadow-glow">
            {formatPrice(event.price)}
          </span>
        </div>

        <Button
          variant={disabled ? "secondary" : "primary"}
          disabled={disabled}
          onClick={() => onBook(event)}
          className="px-5"
        >
          {buttonLabel}
        </Button>
      </div>
    </Card>
  );
}
