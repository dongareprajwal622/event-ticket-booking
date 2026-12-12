import { useCallback, useEffect, useState } from "react";
import { eventsApi } from "../api/client";
import AddSeatsModal from "../components/AddSeatsModal";
import AdminEventModal from "../components/AdminEventModal";
import { useToast } from "../hooks/useToast";
import { formatDateTime, formatPrice } from "../utils/format";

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

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Admin Event Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, delete events, and replenish seat inventory.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          + Create event
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-base font-semibold text-slate-900">No events created yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Click &ldquo;Create event&rdquo; to publish your first event.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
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
              <tbody className="divide-y divide-slate-100">
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-medium text-slate-700">
                      {event.code}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{event.name}</div>
                      <div className="text-xs text-slate-500">{event.venue}</div>
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-700">{event.category}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDateTime(event.starts_at)}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {formatPrice(event.price)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      {event.seats_available}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSeatsError("");
                            setSeatsEvent(event);
                          }}
                          className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          + Seats
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(event)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(event)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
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

