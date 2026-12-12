import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AthleticHero from "../components/AthleticHero";

const EVENTS_WITH_IMAGE = [
  {
    id: 1,
    code: "SOON-1",
    name: "Floodlight Champions Derby",
    venue: "Balewadi Stadium",
    category: "sports",
    starts_at: new Date(2028, 6, 15, 19, 0, 0).toISOString(),
    price: "60.00",
    seats_available: 40,
    image_url: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1200",
  },
  {
    id: 2,
    code: "LATER-2",
    name: "Sunset Acoustic Night",
    venue: "High Spirits",
    category: "concert",
    starts_at: "2028-07-22T20:00:00Z",
    price: "40.00",
    seats_available: 25,
    image_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200",
  },
];

describe("AthleticHero", () => {
  it("renders soonest event image, small date block, headline, action buttons, and marquee dates", async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();
    const onOpenFilters = vi.fn();

    render(
      <AthleticHero
        events={[EVENTS_WITH_IMAGE[1], EVENTS_WITH_IMAGE[0]]}
        onBook={onBook}
        onOpenFilters={onOpenFilters}
      />
    );

    expect(screen.getByRole("heading", { name: /what's on in pune/i })).toBeInTheDocument();
    expect(screen.getByAltText("Floodlight Champions Derby")).toHaveAttribute(
      "src",
      EVENTS_WITH_IMAGE[0].image_url
    );
    expect(screen.getByTestId("hero-date-block")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /book tickets/i }));
    expect(onBook).toHaveBeenCalledWith(EVENTS_WITH_IMAGE[0]);

    await user.click(screen.getByRole("button", { name: /filter lineup/i }));
    expect(onOpenFilters).toHaveBeenCalled();

    expect(screen.getByLabelText("Upcoming events ticker")).toBeInTheDocument();
  });

  it("renders solid #1A1A1A fallback block with day numeral when featured event has no image", () => {
    const noImageEvent = { ...EVENTS_WITH_IMAGE[0], image_url: null };
    render(<AthleticHero events={[noImageEvent]} onBook={vi.fn()} onOpenFilters={vi.fn()} />);

    const fallback = screen.getByTestId("hero-fallback-block");
    expect(fallback).toHaveClass("bg-charcoal");
    expect(fallback).toHaveTextContent("15");
  });
});

