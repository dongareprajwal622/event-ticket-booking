import { formatDateTime, formatPrice, getDateParts, hasEventStarted } from "../utils/format";
import { Badge, Button, Card } from "./ui";

export default function BookingList({ bookings, cancellingId, onCancel }) {
  return (
    <div className="space-y-4">
      {bookings.map((booking) => {
        const started = hasEventStarted(booking.event.starts_at);
        const canCancel = booking.status === "confirmed" && !started;
        const isConfirmed = booking.status === "confirmed";
        const { day, month } = getDateParts(booking.event.starts_at);

        return (
          <Card key={booking.id} className="relative flex flex-col overflow-hidden sm:flex-row">
            <div className="flex flex-1 gap-4 p-5 sm:p-6">
              <div className="hidden w-16 shrink-0 flex-col items-center justify-center rounded-md border border-default bg-surface-muted py-2 text-center sm:flex">
                <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                  {month}
                </span>
                <span className="text-2xl font-bold leading-none text-primary">{day}</span>
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {booking.event.code}
                  </span>
                  <Badge tone={isConfirmed ? "ink" : "accent"} className="uppercase">
                    {booking.status}
                  </Badge>
                  <span className="text-xs text-muted">
                    Booked {formatDateTime(booking.booked_at)}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-primary">{booking.event.name}</h2>
                <p className="text-sm text-muted">
                  {booking.event.venue} • {formatDateTime(booking.event.starts_at)}
                </p>
              </div>
            </div>

            {/* Ticket perforation divider */}
            <div className="relative flex items-center justify-center sm:w-px">
              <div className="h-px w-full border-t border-dashed border-default sm:h-full sm:w-px sm:border-l sm:border-t-0" />
              <span
                aria-hidden="true"
                className="absolute -left-2.5 h-5 w-5 rounded-full border border-default bg-surface-muted sm:-top-2.5 sm:left-1/2 sm:-translate-x-1/2"
              />
              <span
                aria-hidden="true"
                className="absolute -right-2.5 h-5 w-5 rounded-full border border-default bg-surface-muted sm:-bottom-2.5 sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
              />
            </div>

            <div className="flex flex-row items-center justify-between gap-4 bg-surface-muted/70 p-5 sm:w-60 sm:flex-col sm:items-end sm:justify-center sm:p-6">
              <div className="text-left sm:text-right">
                <div className="text-xs font-medium text-muted">
                  {booking.tickets} ticket{booking.tickets > 1 ? "s" : ""}
                </div>
                <div className="mt-1 text-xl font-bold text-primary">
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
                  {cancellingId === booking.id ? "Cancelling..." : "Cancel booking"}
                </Button>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
