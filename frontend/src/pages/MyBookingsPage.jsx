import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
      addToast("Booking cancelled. Seats returned to pool.", "success");
    } catch (err) {
      addToast(err.message || "Unable to cancel booking.", "error");
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-site space-y-6 px-6 py-10 lg:px-8">
      <div className="border-b border-default pb-5">
        <h1 className="text-[28px] font-bold text-primary">My Bookings</h1>
        <p className="mt-1 text-sm text-muted">
          View your confirmed passes and cancel upcoming bookings before the event starts.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-accent bg-accent/10 p-4 text-sm font-medium text-accent-hover"
        >
          <span>{error}</span>
          <Button size="sm" variant="primary" onClick={loadBookings}>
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
        <Card className="p-12 text-center">
          <h2 className="text-xl font-bold text-primary">No bookings yet</h2>
          <p className="mt-2 text-sm text-muted">
            Book tickets for an upcoming concert, game, conference, or play to see them here.
          </p>
          <Link
            to="/events"
            className="mt-5 inline-flex items-center justify-center rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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

      {/* Confirmation Dialog */}
      <Modal
        open={Boolean(confirmBooking)}
        onClose={() => setConfirmBooking(null)}
        titleId="cancel-confirm-title"
        title="Cancel booking?"
        subtitle={confirmBooking?.event?.name}
        maxWidth="max-w-sm"
      >
        <p className="mt-4 text-sm text-gray-700 dark:text-gray-300">
          Cancelling voids your booking for{" "}
          <strong className="font-semibold text-primary">
            {confirmBooking?.tickets} ticket{confirmBooking?.tickets > 1 ? "s" : ""}
          </strong>{" "}
          and immediately returns those seats to the event.
        </p>

        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={() => setConfirmBooking(null)}>
            Keep booking
          </Button>
          <Button variant="primary" loading={Boolean(cancellingId)} onClick={handleConfirmCancel}>
            Yes, cancel booking
          </Button>
        </div>
      </Modal>
    </div>
  );
}
