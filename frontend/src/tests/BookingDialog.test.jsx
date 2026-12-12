import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import BookingDialog from "../components/BookingDialog";

const sampleEvent = {
  id: 5,
  code: "JAZZ-01",
  name: "Evening Jazz Quartet",
  venue: "Blue Note",
  category: "concert",
  starts_at: new Date(Date.now() + 86400000).toISOString(),
  price: "40.00",
  seats_available: 4,
};

describe("BookingDialog", () => {
  it("updates total price and submits selected whole ticket quantity", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn().mockResolvedValue(undefined);

    render(
      <BookingDialog
        event={sampleEvent}
        loading={false}
        error=""
        onClose={vi.fn()}
        onConfirm={onConfirm}
      />
    );

    const qtyInput = screen.getByLabelText(/number of tickets/i);
    expect(qtyInput).toHaveAttribute("min", "1");
    expect(qtyInput).toHaveAttribute("max", "4");

    await user.clear(qtyInput);
    await user.type(qtyInput, "3");

    expect(screen.getByText("$120.00")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /confirm booking/i }));
    expect(onConfirm).toHaveBeenCalledWith(5, 3);
  });

  it("blocks booking when quantity exceeds seats available", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <BookingDialog
        event={sampleEvent}
        loading={false}
        error=""
        onClose={vi.fn()}
        onConfirm={onConfirm}
      />
    );

    const qtyInput = screen.getByLabelText(/number of tickets/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, "5");
    await user.click(screen.getByRole("button", { name: /confirm booking/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/between 1 and 4/i);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});

