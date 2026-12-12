import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import EventCard from "../components/EventCard";

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 60 * 60 * 1000).toISOString();

const baseEvent = {
  id: 1,
  code: "ROCK-2026",
  name: "Midnight Rock Live",
  venue: "City Arena",
  category: "concert",
  starts_at: futureDate,
  price: "49.50",
  seats_available: 12,
};

describe("EventCard", () => {
  it("renders event details and triggers onBook when available", async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();

    render(<EventCard event={baseEvent} onBook={onBook} />);

    expect(screen.getByText("ROCK-2026")).toBeInTheDocument();
    expect(screen.getByText("Midnight Rock Live")).toBeInTheDocument();
    expect(screen.getByText("City Arena")).toBeInTheDocument();
    expect(screen.getByText(/concert/i)).toBeInTheDocument();
    expect(screen.getByText("$49.50")).toBeInTheDocument();
    expect(screen.getByText(/12 seats left/i)).toBeInTheDocument();

    const bookBtn = screen.getByRole("button", { name: /^book$/i });
    expect(bookBtn).toBeEnabled();
    await user.click(bookBtn);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  it("disables Book button when event is sold out", () => {
    render(<EventCard event={{ ...baseEvent, seats_available: 0 }} onBook={vi.fn()} />);

    const bookBtn = screen.getByRole("button", { name: /sold out/i });
    expect(bookBtn).toBeDisabled();
  });

  it("disables Book button when event has already started", () => {
    render(<EventCard event={{ ...baseEvent, starts_at: pastDate }} onBook={vi.fn()} />);

    const bookBtn = screen.getByRole("button", { name: /started/i });
    expect(bookBtn).toBeDisabled();
  });
});

