import { useCallback, useEffect, useState } from "react";
import { eventsApi } from "../api/client";
import AddSeatsModal from "../components/AddSeatsModal";
import AdminEventModal from "../components/AdminEventModal";
import { Badge, Button, Card, Skeleton } from "../components/ui";
import { useToast } from "../hooks/useToast";
import { formatDateTime, formatPrice, hasEventStarted } from "../utils/format";

export default function AdminPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [seatsEvent, setSeatsEvent] = useState(null);
  const [addingSeats, setAddingSeats] = useState(false);
  const [seatsError, setSeatsError] = useState("");
  const { addToast } = useToast();

  const loadAllEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await eventsApi.search({});
      setEvents(data);
    } catch (err) {
      setError(err.message || "Failed to load events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllEvents();
  }, [loadAllEvents]);

  function openCreate() {
    setEditingEvent(null);
    setModalError("");
    setModalOpen(true);
  }

  function openEdit(event) {
    setEditingEvent(event);
    setModalError("");
    setModalOpen(true);
  }

  async function handleSaveEvent(payload) {
    setSaving(true);
    setModalError("");
    try {
      if (editingEvent) {
        const updated = await eventsApi.update(editingEvent.id, payload);
        setEvents((prev) => prev.map((ev) => (ev.id === editingEvent.id ? updated : ev)));
        addToast(`Updated ${updated.code}.`, "success");
      } else {
        const created = await eventsApi.create(payload);
        setEvents((prev) => [...prev, created]);
        addToast(`Published ${created.code}.`, "success");
      }
      setModalOpen(false);
    } catch (err) {
      setModalError(err.message || "Failed to save event.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(event) {
    try {
      await eventsApi.remove(event.id);
      setEvents((prev) => prev.filter((ev) => ev.id !== event.id));
      addToast(`Deleted ${event.code}.`, "success");
    } catch (err) {
      addToast(err.message || "Unable to delete event.", "error");
    }
  }

  async function handleAddSeats(eventId, seats) {
    setAddingSeats(true);
    setSeatsError("");
    try {
      const updated = await eventsApi.addSeats(eventId, seats);
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? updated : ev)));
      setSeatsEvent(null);
      addToast(`Added ${seats} seats to ${updated.code}.`, "success");
    } catch (err) {
      setSeatsError(err.message || "Unable to add seats.");
    } finally {
      setAddingSeats(false);
    }
  }

  const totalSeats = events.reduce((acc, ev) => acc + ev.seats_available, 0);
  const upcomingCount = events.filter((ev) => !hasEventStarted(ev.starts_at)).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-ink/15 pb-5 dark:border-paper/15 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-vermilion">
            Box office desk
          </span>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight">
            Admin Ledger
          </h1>
        </div>
        <Button onClick={openCreate}>+ Create event</Button>
      </div>

      {/* Plain ink & paper summary strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
            Total events
          </span>
          <p className="mt-1 font-mono text-2xl font-bold">{events.length}</p>
        </Card>
        <Card className="p-4">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
            Upcoming
          </span>
          <p className="mt-1 font-mono text-2xl font-bold">{upcomingCount}</p>
        </Card>
        <Card className="p-4">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
            Seats open
          </span>
          <p className="mt-1 font-mono text-2xl font-bold">{totalSeats}</p>
        </Card>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded border border-vermilion bg-vermilion/10 p-4 text-sm text-vermilion"
        >
          {error}
        </div>
      )}

      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : events.length === 0 ? (
        <Card className="p-10 text-center">
          <h2 className="font-display text-xl font-bold">Nothing on the ledger yet.</h2>
          <p className="mt-1 text-sm text-muted">Create your first event to start selling.</p>
        </Card>
      ) : (
        <>
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-ink/15 text-left text-sm dark:divide-paper/15">
                <thead className="border-b border-ink/20 bg-ink/5 font-mono text-[11px] uppercase tracking-wider text-muted dark:border-paper/20 dark:bg-paper/5">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Starts</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Seats</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10 dark:divide-paper/10">
                  {events.map((event) => (
                    <tr key={event.id} className="hover:bg-ink/5 dark:hover:bg-paper/5">
                      <td className="px-4 py-3 font-mono text-xs font-bold">{event.code}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{event.name}</div>
                        <div className="text-xs text-muted">{event.venue}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone="ink">{event.category}</Badge>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted">
                        {formatDateTime(event.starts_at)}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold">{formatPrice(event.price)}</td>
                      <td className="px-4 py-3">
                        <Badge tone={event.seats_available === 0 ? "vermilion" : "ink"}>
                          {event.seats_available}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="secondary"
                            aria-label={`Add seats to ${event.name}`}
                            onClick={() => {
                              setSeatsError("");
                              setSeatsEvent(event);
                            }}
                          >
                            + Seats
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            aria-label={`Edit ${event.name}`}
                            onClick={() => openEdit(event)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            aria-label={`Delete ${event.name}`}
                            onClick={() => handleDelete(event)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="space-y-3 md:hidden">
            {events.map((event) => (
              <Card key={event.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-vermilion">{event.code}</span>
                    <h2 className="font-display text-lg font-bold">{event.name}</h2>
                    <p className="font-mono text-xs text-muted">
                      {event.venue} • {formatDateTime(event.starts_at)}
                    </p>
                  </div>
                  <Badge tone="ink">{event.category}</Badge>
                </div>
                <div className="flex items-center justify-between border-t border-ink/15 pt-3 dark:border-paper/15">
                  <span className="font-mono text-sm font-bold">
                    {formatPrice(event.price)} • {event.seats_available} seats
                  </span>
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSeatsError("");
                        setSeatsEvent(event);
                      }}
                    >
                      + Seats
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(event)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleDelete(event)}>
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <AdminEventModal
        open={modalOpen}
        event={editingEvent}
        loading={saving}
        error={modalError}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveEvent}
      />

      <AddSeatsModal
        event={seatsEvent}
        loading={addingSeats}
        error={seatsError}
        onClose={() => setSeatsEvent(null)}
        onAdd={handleAddSeats}
      />
    </div>
  );
}
