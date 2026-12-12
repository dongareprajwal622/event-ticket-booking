import { formatDateTime, formatPrice, getDateParts, hasEventStarted } from "../utils/format";
import { Button } from "./ui";

export default function BookingList({ bookings, cancellingId, onCancel }) {
  return (
    <div className="space-y-5">
      {bookings.map((booking) => {
        const started = hasEventStarted(booking.event.starts_at);
        const canCancel = booking.status === "confirmed" && !started;
        const isConfirmed = booking.status === "confirmed";
        const { day, month } = getDateParts(booking.event.starts_at);

        return (
          <article
            key={booking.id}
            className="relative flex flex-col overflow-hidden rounded-md border border-ink/30 bg-paper text-ink dark:border-paper/30 dark:bg-ink dark:text-paper sm:flex-row"
          >
            {/* Left main ticket stub */}
            <div className="flex flex-1 gap-4 p-5 sm:p-6">
              <div className="hidden w-16 shrink-0 flex-col items-center justify-center border border-ink/25 py-2 text-center dark:border-paper/25 sm:flex">
                <span className="font-mono text-[10px] font-bold tracking-widest text-vermilion">
                  {month}
                </span>
                <span className="font-display text-3xl font-black leading-none">{day}</span>
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
                    {booking.event.code}
                  </span>
                  <span
                    className={`inline-block -rotate-2 rounded-sm border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest ${
                      isConfirmed
                        ? "border-ink text-ink dark:border-paper dark:text-paper"
                        : "border-vermilion text-vermilion"
                    }`}
                  >
                    {booking.status}
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    Issued {formatDateTime(booking.booked_at)}
                  </span>
                </div>

                <h2 className="font-display text-xl font-black tracking-tight sm:text-2xl">
                  {booking.event.name}
                </h2>
                <p className="font-mono text-xs text-muted">
                  {booking.event.venue} • {formatDateTime(booking.event.starts_at)}
                </p>
              </div>
            </div>

            {/* Real perforation & notch */}
            <div className="relative flex items-center justify-center sm:w-px">
              <div className="h-px w-full border-t border-dashed border-ink/35 dark:border-paper/35 sm:h-full sm:w-px sm:border-l sm:border-t-0" />
              <span
                aria-hidden="true"
                className="absolute -left-2.5 h-5 w-5 rounded-full border border-ink/30 bg-paper dark:border-paper/30 dark:bg-ink sm:-top-2.5 sm:left-1/2 sm:-translate-x-1/2"
              />
              <span
                aria-hidden="true"
                className="absolute -right-2.5 h-5 w-5 rounded-full border border-ink/30 bg-paper dark:border-paper/30 dark:bg-ink sm:-bottom-2.5 sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
              />
            </div>

            {/* Right tear-off counterfoil */}
            <div className="flex flex-row items-center justify-between gap-4 bg-ink/5 p-5 dark:bg-paper/5 sm:w-64 sm:flex-col sm:items-end sm:justify-center sm:p-6">
              <div className="text-left sm:text-right">
                <div className="font-mono text-xs uppercase tracking-wider text-muted">
                  {booking.tickets} ticket{booking.tickets > 1 ? "s" : ""}
                </div>
                <div className="mt-1 font-mono text-2xl font-bold">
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
          </article>
        );
      })}
    </div>
  );
}
