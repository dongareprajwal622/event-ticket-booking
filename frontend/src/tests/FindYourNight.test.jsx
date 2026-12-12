import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import FindYourNight from "../components/FindYourNight";
import { recommendEvent } from "../utils/recommendations";

const SAMPLE_EVENTS = [
  {
    id: 10,
    code: "CON-1",
    name: "FC Road Guitar Night",
    venue: "AntiSocial Pune",
    category: "concert",
    starts_at: "2028-06-01T19:00:00Z",
    price: "80.00",
    seats_available: 25,
  },
  {
    id: 11,
    code: "SPT-2",
    name: "Pune Derby Floodlights",
    venue: "Balewadi Turf",
    category: "sports",
    starts_at: "2028-06-02T19:00:00Z",
    price: "30.00",
    seats_available: 12,
  },
  {
    id: 12,
    code: "THE-3",
    name: "Black Box Play",
    venue: "Bal Gandharva",
    category: "theatre",
    starts_at: "2028-06-03T18:30:00Z",
    price: "25.00",
    seats_available: 9,
  },
];

describe("FindYourNight recommendation logic and widget", () => {
  it("matches mood category within budget and falls back cleanly", () => {
    const exact = recommendEvent(SAMPLE_EVENTS, { mood: "competitive", maxBudget: 40 });
    expect(exact?.event.id).toBe(11);
    expect(exact?.matchType).toBe("exact");

    const overBudget = recommendEvent(SAMPLE_EVENTS, { mood: "loud", maxBudget: 40 });
    expect(overBudget?.event.id).toBe(10);
    expect(overBudget?.matchType).toBe("mood_over_budget");
  });

  it("updates recommended event card when mood and budget change", async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();

    render(<FindYourNight events={SAMPLE_EVENTS} onBook={onBook} />);

    expect(screen.getByText("FC Road Guitar Night")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /competitive/i }));
    expect(screen.getByText("Pune Derby Floodlights")).toBeInTheDocument();

    const slider = screen.getByLabelText(/max ticket budget/i);
    fireEvent.change(slider, { target: { value: "25" } });
    await user.click(screen.getByRole("button", { name: /dramatic/i }));
    expect(screen.getByText("Black Box Play")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /grab this night/i }));
    expect(onBook).toHaveBeenCalledWith(SAMPLE_EVENTS[2]);
  });
});

