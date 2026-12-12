import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import BookingList from "../components/BookingList";

const futureDate = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

const bookings = [
  {
    id: 101,
    user_id: 1,
    event_id: 10,
    tickets: 2,
    total_price: "90.00",
    booked_at: new Date().toISOString(),
    status: "confirmed",
    event: {
      id: 10,
      code: "UP-CONF",
      name: "Upcoming Symphony",
      venue: "Grand Hall",
      category: "concert",
      starts_at: futureDate,
      price: "45.00",
      seats_available: 30,
    },
  },
  {
    id: 102,
    user_id: 1,
    event_id: 11,
    tickets: 1,
    total_price: "30.00",
    booked_at: new Date().toISOString(),
    status: "cancelled",
    event: {
      id: 11,
      code: "UP-CANC",
      name: "Cancelled Comedy Night",
      venue: "Club Stage",
      category: "theatre",
      starts_at: futureDate,
      price: "30.00",
      seats_available: 15,
    },
  },
  {
    id: 103,
    user_id: 1,
    event_id: 12,
    tickets: 3,
    total_price: "150.00",
    booked_at: new Date().toISOString(),
    status: "confirmed",
    event: {
      id: 12,
      code: "PAST-CONF",
      name: "Past Derby Match",
      venue: "City Stadium",
      category: "sports",
      starts_at: pastDate,
      price: "50.00",
      seats_available: 0,
    },
  },
];

describe("BookingList", () => {
  it("displays status, tickets, total, event info, and Cancel only for upcoming confirmed bookings", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();

    render(<BookingList bookings={bookings} cancellingId={null} onCancel={onCancel} />);

    expect(screen.getByText("Upcoming Symphony")).toBeInTheDocument();
    expect(screen.getByText("$90.00")).toBeInTheDocument();
    expect(screen.getByText("Cancelled Comedy Night")).toBeInTheDocument();
    expect(screen.getByText("Past Derby Match")).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole("button", { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);
    expect(onCancel).toHaveBeenCalledWith(101);
  });
});

