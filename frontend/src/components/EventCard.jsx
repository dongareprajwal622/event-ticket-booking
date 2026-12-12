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
          <span className="text-xs font-medium text-muted">{event.code}</span>
          <span className={`rounded px-2 py-0.5 text-xs font-semibold capitalize ${badgeStyle}`}>
            {event.category}
          </span>
        </div>

        <div className="mt-4 flex items-start gap-3">
          <div className="rounded-md border border-default bg-surface-muted px-2.5 py-1 text-center">
            <span className="block text-[10px] font-bold uppercase text-accent">{month}</span>
            <span className="block text-xl font-bold leading-none text-primary">{day}</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-primary">{event.name}</h2>
            <p className="mt-0.5 text-sm text-muted">{event.venue}</p>
            <p className="mt-1 text-xs text-muted">{formatDateTime(event.starts_at)}</p>
          </div>
        </div>

        <div className="mt-4">
          <Badge tone={soldOut || event.seats_available < 20 ? "accent" : "ink"}>
            {event.seats_available} seats left
          </Badge>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-default pt-4">
        <span className="text-lg font-bold text-primary">{formatPrice(event.price)}</span>
        <Button
          variant={disabled ? "secondary" : "primary"}
          disabled={disabled}
          onClick={() => onBook(event)}
        >
          {buttonLabel}
        </Button>
      </div>
    </Card>
  );
}
