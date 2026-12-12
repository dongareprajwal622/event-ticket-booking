import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import HeroCarousel from "../components/HeroCarousel";

const makeEvent = (id, name, category = "concert") => ({
  id,
  code: `CODE-${id}`,
  name,
  venue: `Venue ${id}`,
  category,
  starts_at: new Date(Date.now() + id * 86400000).toISOString(),
  price: "55.00",
  seats_available: 40,
  image_url: `https://images.unsplash.com/photo-${id}`,
});

const slides = [
  makeEvent(1, "Headline Concert"),
  makeEvent(2, "AI Tech Summit", "conference"),
  makeEvent(3, "Cup Finals", "sports"),
];

describe("HeroCarousel", () => {
  it("navigates slides via arrow controls and dot indicators and triggers Book now", async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();

    render(<HeroCarousel events={slides} onBook={onBook} />);

    expect(screen.getByRole("heading", { name: "Headline Concert" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next slide/i }));
    expect(screen.getByRole("heading", { name: "AI Tech Summit" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /previous slide/i }));
    expect(screen.getByRole("heading", { name: "Headline Concert" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /go to slide 3/i }));
    expect(screen.getByRole("heading", { name: "Cup Finals" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /book now/i }));
    expect(onBook).toHaveBeenCalledWith(slides[2]);
  });
});

