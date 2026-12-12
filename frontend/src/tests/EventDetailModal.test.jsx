import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import EventDetailModal from "../components/EventDetailModal";

const futureEvent = {
  id: 7,
  code: "PUNE-JAZZ",
  name: "Monsoon Jazz Night",
  venue: "Bal Gandharva Rangmandir",
  category: "concert",
  starts_at: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
  price: "35.00",
  seats_available: 4,
  image_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800",
};

describe("EventDetailModal", () => {
  it("opens detail view, updates quantity and total, and submits booking", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <EventDetailModal
        event={futureEvent}
        loading={false}
        error=""
        onClose={onClose}
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Monsoon Jazz Night" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /increase quantity/i }));
    expect(screen.getByText("$70.00")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /confirm booking/i }));
    expect(onConfirm).toHaveBeenCalledWith(7, 2);

    await user.click(screen.getByRole("button", { name: /close dialog/i }));
    expect(onClose).toHaveBeenCalled();
  });

  it("closes on Escape and disables booking when sold out or started", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const { rerender } = render(
      <EventDetailModal
        event={{ ...futureEvent, seats_available: 0 }}
        loading={false}
        error=""
        onClose={onClose}
        onConfirm={vi.fn()}
      />
    );

    expect(screen.getByRole("button", { name: /sold out/i })).toBeDisabled();

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <EventDetailModal
        event={{ ...futureEvent, starts_at: new Date(Date.now() - 3600000).toISOString() }}
        loading={false}
        error=""
        onClose={onClose}
        onConfirm={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: /event started/i })).toBeDisabled();
  });
});

