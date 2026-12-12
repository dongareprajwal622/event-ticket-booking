import { formatDateTime, formatPrice, getDateParts, hasEventStarted } from "../utils/format";
import { Button, Card } from "./ui";

export default function BookingList({ bookings, cancellingId, onCancel }) {
  return (
    <div className="space-y-4">
      {bookings.map((booking) => {
        const started = hasEventStarted(booking.event.starts_at);
        const canCancel = booking.status === "confirmed" && !started;
        const isConfirmed = booking.status === "confirmed";
        const { day, month } = getDateParts(booking.event.starts_at);

        return (
          <Card
            key={booking.id}
            className="relative flex flex-col overflow-hidden sm:flex-row"
          >
            <div className="flex flex-1 gap-4 p-5 sm:p-6">
              <div className="hidden w-16 shrink-0 flex-col items-center justify-center rounded border border-ink/25 bg-bone py-2 text-center dark:border-bone/25 dark:bg-ink sm:flex">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-signal">
                  {month}
                </span>
                <span className="font-display text-3xl leading-none">{day}</span>
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
                    {booking.event.code}
                  </span>
                  <span
                    className={`inline-block -rotate-2 rounded-sm border-2 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest ${
                      isConfirmed
                        ? "border-ink bg-bone text-ink dark:border-bone dark:bg-ink dark:text-bone"
                        : "border-signal bg-bone text-signal dark:bg-ink"
                    }`}
                  >
                    {booking.status}
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    Issued {formatDateTime(booking.booked_at)}
                  </span>
                </div>

                <h2 className="font-display text-2xl uppercase tracking-tight text-ink dark:text-bone">
                  {booking.event.name}
                </h2>
                <p className="font-mono text-xs text-muted">
                  {booking.event.venue} • {formatDateTime(booking.event.starts_at)}
                </p>
              </div>
            </div>

            {/* Ticket perforation divider */}
            <div className="relative flex items-center justify-center sm:w-px">
              <div className="h-px w-full border-t border-dashed border-ink/30 dark:border-bone/30 sm:h-full sm:w-px sm:border-l sm:border-t-0" />
              <span
                aria-hidden="true"
                className="absolute -left-2.5 h-5 w-5 rounded-full border border-ink/20 bg-bone dark:border-bone/20 dark:bg-ink sm:-top-2.5 sm:left-1/2 sm:-translate-x-1/2"
              />
              <span
                aria-hidden="true"
                className="absolute -right-2.5 h-5 w-5 rounded-full border border-ink/20 bg-bone dark:border-bone/20 dark:bg-ink sm:-bottom-2.5 sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
              />
            </div>

            <div className="flex flex-row items-center justify-between gap-4 bg-ink/5 p-5 dark:bg-bone/5 sm:w-64 sm:flex-col sm:items-end sm:justify-center sm:p-6">
              <div className="text-left sm:text-right">
                <div className="font-mono text-xs uppercase tracking-wider text-muted">
                  {booking.tickets} ticket{booking.tickets > 1 ? "s" : ""}
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-ink dark:text-bone">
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
