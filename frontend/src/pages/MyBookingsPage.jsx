import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { bookingsApi } from "../api/client";
import BookingList from "../components/BookingList";
import { Button, Card, Modal, Skeleton } from "../components/ui";
import { useToast } from "../hooks/useToast";
import { Reveal } from "../motion";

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
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div className="border-b-2 border-ink pb-5 dark:border-bone">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal">
          Your stubs
        </span>
        <Reveal
          text="My Bookings"
          as="h1"
          className="mt-1 font-display text-5xl uppercase tracking-tight sm:text-6xl"
        />
        <p className="mt-2 text-sm text-muted">
          Keep your stub handy at the door. Confirmed upcoming passes can be cancelled before
          start time.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded border border-signal bg-signal/10 p-4 text-sm text-signal"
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
        <Card className="p-12 text-center">
          <span className="font-mono text-xs uppercase tracking-widest text-signal">
            Empty pocket
          </span>
          <h2 className="mt-2 font-display text-4xl uppercase">
            Nothing booked yet. Try another night.
          </h2>
          <p className="mt-2 text-sm text-muted">
            Grab tickets for a gig, fixture, or play in Pune to see your stub here.
          </p>
          <Link
            to="/events"
            className="mt-6 inline-flex items-center justify-center rounded border border-ink bg-ink px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-bone transition-colors hover:border-signal hover:bg-signal hover:text-ink dark:border-bone dark:bg-bone dark:text-ink"
          >
            See what&apos;s on
          </Link>
        </Card>
      ) : (
        <BookingList
          bookings={bookings}
          cancellingId={cancellingId}
          onCancel={handleRequestCancel}
        />
      )}

      {/* Confirmation sheet */}
      <Modal
        open={Boolean(confirmBooking)}
        onClose={() => setConfirmBooking(null)}
        titleId="cancel-confirm-title"
        title="Release these seats?"
        subtitle={confirmBooking?.event?.name}
        maxWidth="max-w-sm"
      >
        <p className="mt-4 text-sm text-ink dark:text-bone">
          Cancelling voids your stub for{" "}
          <strong className="font-mono">
            {confirmBooking?.tickets} ticket{confirmBooking?.tickets > 1 ? "s" : ""}
          </strong>{" "}
          and returns the seats right away.
        </p>

        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={() => setConfirmBooking(null)}>
            Keep stub
          </Button>
          <Button variant="danger" loading={Boolean(cancellingId)} onClick={handleConfirmCancel}>
            Yes, cancel booking
          </Button>
        </div>
      </Modal>
    </div>
  );
}
