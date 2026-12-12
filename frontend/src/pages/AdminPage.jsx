import { useCallback, useEffect, useState } from "react";
import { Armchair, CalendarCheck2, Layers, Pencil, Plus, PlusCircle, Trash2 } from "lucide-react";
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
        addToast(`Updated event ${updated.code}.`, "success");
      } else {
        const created = await eventsApi.create(payload);
        setEvents((prev) => [...prev, created]);
        addToast(`Created event ${created.code}.`, "success");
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
      addToast(`Deleted event ${event.code}.`, "success");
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

  const stats = [
    { label: "Total events", value: events.length, Icon: Layers, tone: "bg-cat-concert" },
    { label: "Upcoming events", value: upcomingCount, Icon: CalendarCheck2, tone: "bg-cat-conference" },
    { label: "Total seats open", value: totalSeats, Icon: Armchair, tone: "bg-cat-sports" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-txt-light dark:text-txt-dark sm:text-3xl">
            Admin Event Studio
          </h1>
          <p className="mt-1 text-sm text-txt-mutedLight dark:text-txt-mutedDark">
            Manage catalog events, pricing, and live seat inventory.
          </p>
        </div>

        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create event
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, Icon, tone }) => (
          <Card key={label} className="flex items-center gap-4 p-5">
            <span
              className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-txt-dark shadow-glow ${tone}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-txt-mutedLight dark:text-txt-mutedDark">
                {label}
              </span>
              <p className="font-display text-2xl font-extrabold text-txt-light dark:text-txt-dark">
                {value}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-tone-rose/30 bg-tone-rose/10 p-4 text-sm text-tone-rose"
        >
          {error}
        </div>
      )}

      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : events.length === 0 ? (
        <Card className="p-12 text-center">
          <h2 className="font-display text-lg font-bold text-txt-light dark:text-txt-dark">
            No events created yet
          </h2>
          <p className="mt-1 text-sm text-txt-mutedLight dark:text-txt-mutedDark">
            Click &ldquo;Create event&rdquo; to publish your first event.
          </p>
        </Card>
      ) : (
        <>
          {/* Desktop table */}
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-canvas-border text-left text-sm dark:divide-ink-800">
                <thead className="bg-canvas-light/70 text-xs font-semibold uppercase tracking-wider text-txt-mutedLight dark:bg-ink-800/60 dark:text-txt-mutedDark">
                  <tr>
                    <th className="px-5 py-3.5">Code</th>
                    <th className="px-5 py-3.5">Event</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Starts</th>
                    <th className="px-5 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Seats</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-canvas-border/70 dark:divide-ink-800/70">
                  {events.map((event) => (
                    <tr
                      key={event.id}
                      className="transition hover:bg-canvas-light/60 dark:hover:bg-ink-800/40"
                    >
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-accent-indigo dark:text-brand-400">
                        {event.code}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-display font-bold text-txt-light dark:text-txt-dark">
                          {event.name}
                        </div>
                        <div className="text-xs text-txt-mutedLight dark:text-txt-mutedDark">
                          {event.venue}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Badge tone="indigo" className="capitalize">
                          {event.category}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-xs text-txt-mutedLight dark:text-txt-mutedDark">
                        {formatDateTime(event.starts_at)}
                      </td>
                      <td className="px-5 py-4 font-semibold text-txt-light dark:text-txt-dark">
                        {formatPrice(event.price)}
                      </td>
                      <td className="px-5 py-4">
                        <Badge tone={event.seats_available === 0 ? "rose" : "emerald"}>
                          {event.seats_available}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="secondary"
                            aria-label={`Add seats to ${event.name}`}
                            onClick={() => {
                              setSeatsError("");
                              setSeatsEvent(event);
                            }}
                          >
                            <PlusCircle className="h-3.5 w-3.5 text-accent-indigo" aria-hidden="true" />
                            Seats
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            aria-label={`Edit ${event.name}`}
                            onClick={() => openEdit(event)}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            aria-label={`Delete ${event.name}`}
                            onClick={() => handleDelete(event)}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {events.map((event) => (
              <Card key={event.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-accent-indigo dark:text-brand-400">
                      {event.code}
                    </span>
                    <h2 className="font-display text-base font-bold text-txt-light dark:text-txt-dark">
                      {event.name}
                    </h2>
                    <p className="text-xs text-txt-mutedLight dark:text-txt-mutedDark">
                      {event.venue} • {formatDateTime(event.starts_at)}
                    </p>
                  </div>
                  <Badge tone="indigo" className="capitalize">
                    {event.category}
                  </Badge>
                </div>

                <div className="flex items-center justify-between border-t border-canvas-border pt-3 dark:border-ink-800">
                  <div className="text-sm font-bold text-txt-light dark:text-txt-dark">
                    {formatPrice(event.price)} •{" "}
                    <span className="text-tone-emerald">{event.seats_available} seats</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="secondary"
                      aria-label={`Add seats to ${event.name}`}
                      onClick={() => {
                        setSeatsError("");
                        setSeatsEvent(event);
                      }}
                    >
                      <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      aria-label={`Edit ${event.name}`}
                      onClick={() => openEdit(event)}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      aria-label={`Delete ${event.name}`}
                      onClick={() => handleDelete(event)}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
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
