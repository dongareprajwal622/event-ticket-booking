import {
  CATEGORY_STYLES,
  formatDateTime,
  formatPrice,
  getDateParts,
  hasEventStarted,
} from "../utils/format";
import { Badge, Button, Card } from "./ui";

export default function EventCard({ event, onBook, style }) {
  const started = hasEventStarted(event.starts_at);
  const soldOut = event.seats_available <= 0;
  const disabled = started || soldOut;

  let buttonLabel = "Book";
  if (started) buttonLabel = "Event started";
  else if (soldOut) buttonLabel = "Sold out";

  const badgeStyle = CATEGORY_STYLES[event.category] || "";
  const { day, month } = getDateParts(event.starts_at);

  return (
    <Card hoverLift style={style} className="flex flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs text-muted">{event.code}</span>
          <span
            className={`rounded-sm px-2 py-0.5 font-mono text-[11px] uppercase ${badgeStyle}`}
          >
            {event.category}
          </span>
        </div>

        <div className="mt-4 flex items-start gap-3">
          <div className="rounded border border-ink/25 px-2.5 py-1 text-center dark:border-paper/25">
            <span className="block font-mono text-[9px] font-bold text-vermilion">{month}</span>
            <span className="block font-display text-xl font-black leading-none">{day}</span>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-ink dark:text-paper">
              {event.name}
            </h2>
            <p className="mt-0.5 text-sm text-muted">{event.venue}</p>
            <p className="mt-1 font-mono text-xs text-muted">{formatDateTime(event.starts_at)}</p>
          </div>
        </div>

        <div className="mt-4">
          <Badge tone={soldOut || event.seats_available < 20 ? "vermilion" : "ink"}>
            {event.seats_available} seats left
          </Badge>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-ink/15 pt-4 dark:border-paper/15">
        <span className="font-mono text-lg font-bold text-ink dark:text-paper">
          {formatPrice(event.price)}
        </span>
        <Button variant={disabled ? "secondary" : "primary"} disabled={disabled} onClick={() => onBook(event)}>
          {buttonLabel}
        </Button>
      </div>
    </Card>
  );
}
