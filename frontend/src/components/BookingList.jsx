import { CalendarClock, MapPin, Ticket, XCircle } from "lucide-react";
import { formatDateTime, formatPrice, hasEventStarted } from "../utils/format";
import { Badge, Button, Card } from "./ui";

const STATUS_TONE = {
  confirmed: "emerald",
  cancelled: "rose",
};

export default function BookingList({ bookings, cancellingId, onCancel }) {
  return (
    <div className="space-y-5">
      {bookings.map((booking, idx) => {
        const started = hasEventStarted(booking.event.starts_at);
        const canCancel = booking.status === "confirmed" && !started;
        const tone = STATUS_TONE[booking.status] || "neutral";

        return (
          <Card
            key={booking.id}
            style={{ animationDelay: `${Math.min(idx, 8) * 50}ms` }}
            className="animate-fade-in-up relative overflow-hidden"
          >
            <div className="flex flex-col sm:flex-row">
              {/* Left ticket stub */}
              <div className="flex-1 space-y-3 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-pill bg-canvas-light px-2.5 py-0.5 font-mono text-xs font-semibold text-txt-light ring-1 ring-inset ring-canvas-border dark:bg-ink-800 dark:text-txt-dark dark:ring-ink-700">
                    {booking.event.code}
                  </span>
                  <Badge tone={tone} className="capitalize">
                    {booking.status}
                  </Badge>
                  <span className="text-xs text-txt-mutedLight dark:text-txt-mutedDark">
                    Booked {formatDateTime(booking.booked_at)}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold tracking-tight text-txt-light dark:text-txt-dark">
                  {booking.event.name}
                </h2>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-txt-mutedLight dark:text-txt-mutedDark">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-accent-indigo" aria-hidden="true" />
                    {booking.event.venue}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock className="h-4 w-4 text-accent-violet" aria-hidden="true" />
                    {formatDateTime(booking.event.starts_at)}
                  </span>
                </div>
              </div>

              {/* Perforated tear divider with circular notches */}
              <div className="relative flex items-center justify-center sm:w-px">
                <div className="h-px w-full border-t-2 border-dashed border-canvas-border dark:border-ink-700 sm:h-full sm:w-px sm:border-l-2 sm:border-t-0" />
                <span
                  aria-hidden="true"
                  className="absolute -left-3 h-6 w-6 rounded-full border border-canvas-border bg-canvas-light dark:border-ink-700 dark:bg-ink-950 sm:-top-3 sm:left-1/2 sm:-translate-x-1/2"
                />
                <span
                  aria-hidden="true"
                  className="absolute -right-3 h-6 w-6 rounded-full border border-canvas-border bg-canvas-light dark:border-ink-700 dark:bg-ink-950 sm:-bottom-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
                />
              </div>

              {/* Right ticket stub */}
              <div className="flex flex-row items-center justify-between gap-4 bg-canvas-light/50 p-5 dark:bg-ink-800/40 sm:w-64 sm:flex-col sm:items-end sm:justify-center sm:p-6">
                <div className="text-left sm:text-right">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-txt-mutedLight dark:text-txt-mutedDark">
                    <Ticket className="h-3.5 w-3.5 text-accent-pink" aria-hidden="true" />
                    {booking.tickets} ticket{booking.tickets > 1 ? "s" : ""}
                  </div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-txt-light dark:text-txt-dark">
                    {formatPrice(booking.total_price)}
                  </div>
                </div>

                {canCancel && (
                  <Button
                    variant="danger"
                    size="sm"
                    loading={cancellingId === booking.id}
                    onClick={() => onCancel(booking.id)}
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    {cancellingId === booking.id ? "Cancelling..." : "Cancel booking"}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
