import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import WeekTimetable from "../components/WeekTimetable";

// Local-timezone Monday & Friday in May 2028 so weekday tabs are timezone-safe.
const MONDAY_ISO = new Date(2028, 4, 1, 19, 30, 0).toISOString();
const FRIDAY_ISO = new Date(2028, 4, 5, 20, 0, 0).toISOString();

const SAMPLE_EVENTS = [
  {
    id: 1,
    code: "PUN-MON-1",
    name: "Koregaon Monday Acoustic",
    venue: "High Spirits",
    category: "concert",
    starts_at: MONDAY_ISO,
    price: "35.00",
    seats_available: 3,
  },
  {
    id: 2,
    code: "PUN-FRI-2",
    name: "Balewadi Night Derby",
    venue: "Shree Shiv Chhatrapati Stadium",
    category: "sports",
    starts_at: FRIDAY_ISO,
    price: "45.00",
    seats_available: 18,
  },
];

describe("WeekTimetable", () => {
  it("filters events by weekday tabs and category chips and triggers Book", async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();

    render(<WeekTimetable events={SAMPLE_EVENTS} onBook={onBook} />);

    expect(screen.getByText("Koregaon Monday Acoustic")).toBeInTheDocument();
    expect(screen.getByText("Balewadi Night Derby")).toBeInTheDocument();
    expect(screen.getByText("3 left")).toBeInTheDocument();

    // Filter to Monday tab
    await user.click(screen.getByRole("tab", { name: "Mon" }));
    expect(screen.getByText("Koregaon Monday Acoustic")).toBeInTheDocument();
    expect(screen.queryByText("Balewadi Night Derby")).not.toBeInTheDocument();

    // Switch to Friday tab
    await user.click(screen.getByRole("tab", { name: "Fri" }));
    expect(screen.getByText("Balewadi Night Derby")).toBeInTheDocument();
    expect(screen.queryByText("Koregaon Monday Acoustic")).not.toBeInTheDocument();

    // Reset day to All and filter by concert category
    await user.click(screen.getByRole("tab", { name: "All" }));
    await user.click(screen.getByRole("button", { name: "concert" }));
    expect(screen.getByText("Koregaon Monday Acoustic")).toBeInTheDocument();
    expect(screen.queryByText("Balewadi Night Derby")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^book$/i }));
    expect(onBook).toHaveBeenCalledWith(SAMPLE_EVENTS[0]);
  });
});

