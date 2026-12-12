import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Ticket } from "lucide-react";
import { bookingsApi } from "../api/client";
import BookingList from "../components/BookingList";
import { Button, Card, Modal, Skeleton } from "../components/ui";
import { useToast } from "../hooks/useToast";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [confirmBooking, setConfirmBooking] = useState(null);
  const { addToast } = useToast();

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await bookingsApi.listMine();
      setBookings(data);
    } catch (err) {
      setError(err.message || "Failed to load your bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  function handleRequestCancel(bookingId) {
    const match = bookings.find((b) => b.id === bookingId);
    if (match) {
      setConfirmBooking(match);
    }
  }

  async function handleConfirmCancel() {
    if (!confirmBooking) return;
    const bookingId = confirmBooking.id;
    setCancellingId(bookingId);
    try {
      const updated = await bookingsApi.cancel(bookingId);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
      setConfirmBooking(null);
      addToast("Booking cancelled and seats returned.", "success");
    } catch (err) {
      addToast(err.message || "Unable to cancel booking.", "error");
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-txt-light dark:text-txt-dark sm:text-3xl">
          My Bookings
        </h1>
        <p className="text-sm text-txt-mutedLight dark:text-txt-mutedDark">
          Your digital event passes. Cancel upcoming confirmed reservations anytime before doors
          open.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-tone-rose/30 bg-tone-rose/10 p-4 text-sm text-tone-rose"
        >
          <span>{error}</span>
          <Button size="sm" variant="danger" onClick={loadBookings}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-36 w-full" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-gradient text-txt-dark shadow-glow">
            <Ticket className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-txt-light dark:text-txt-dark">
            No bookings yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-txt-mutedLight dark:text-txt-mutedDark">
            Browse upcoming events and reserve your first tickets.
          </p>
          <Link
            to="/events"
            className="mt-5 inline-flex items-center justify-center rounded-2xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-txt-dark shadow-glow transition hover:bg-brand-gradient-hover"
          >
            Browse events
          </Link>
        </Card>
      ) : (
        <BookingList
          bookings={bookings}
          cancellingId={cancellingId}
          onCancel={handleRequestCancel}
        />
      )}

      <Modal
        open={Boolean(confirmBooking)}
        onClose={() => setConfirmBooking(null)}
        titleId="cancel-confirm-title"
        title="Cancel this booking?"
        subtitle={confirmBooking?.event?.name}
        maxWidth="max-w-sm"
      >
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-tone-amber/30 bg-tone-amber/10 p-3.5 text-sm text-txt-light dark:text-txt-dark">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-tone-amber" aria-hidden="true" />
          <p>
            This will cancel your reservation for{" "}
            <strong>
              {confirmBooking?.tickets} ticket{confirmBooking?.tickets > 1 ? "s" : ""}
            </strong>{" "}
            and release the seats immediately.
          </p>
        </div>

        <div className="mt-5 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={() => setConfirmBooking(null)}>
            Keep booking
          </Button>
          <Button
            variant="danger"
            loading={Boolean(cancellingId)}
            onClick={handleConfirmCancel}
          >
            Yes, cancel booking
          </Button>
        </div>
      </Modal>
    </div>
  );
}
