import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PosterCard from "../components/PosterCard";

const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

const baseEvent = {
  id: 1,
  code: "NEON-01",
  name: "Neon Horizon Festival",
  venue: "Skyline Arena",
  category: "concert",
  starts_at: futureDate,
  price: "49.50",
  seats_available: 12,
  image_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800",
};

describe("PosterCard", () => {
  it("renders poster image, price chip, low-seat ribbon, and opens details on click", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(<PosterCard event={baseEvent} onSelect={onSelect} />);

    const img = screen.getByRole("img", { name: "Neon Horizon Festival" });
    expect(img).toHaveAttribute("src", baseEvent.image_url);
    expect(screen.getByText("$49.50")).toBeInTheDocument();
    expect(screen.getByText(/few seats left/i)).toBeInTheDocument();
    expect(screen.getByText("Skyline Arena")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /neon horizon festival/i }));
    expect(onSelect).toHaveBeenCalledWith(baseEvent);
  });

  it("shows Sold out ribbon when seats_available is zero", () => {
    render(<PosterCard event={{ ...baseEvent, seats_available: 0 }} onSelect={vi.fn()} />);

    expect(screen.getByText(/sold out/i)).toBeInTheDocument();
    expect(screen.queryByText(/few seats left/i)).not.toBeInTheDocument();
  });

  it("shows Started badge when event has already started", () => {
    render(<PosterCard event={{ ...baseEvent, starts_at: pastDate }} onSelect={vi.fn()} />);

    expect(screen.getByText(/started/i)).toBeInTheDocument();
  });

  it("falls back to category gradient visual when image_url is missing or fails to load", () => {
    const { rerender } = render(
      <PosterCard event={{ ...baseEvent, image_url: null }} onSelect={vi.fn()} />
    );

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByTestId("poster-fallback-concert")).toBeInTheDocument();

    rerender(<PosterCard event={baseEvent} onSelect={vi.fn()} />);
    const img = screen.getByRole("img", { name: "Neon Horizon Festival" });
    fireEvent.error(img);
    expect(screen.getByTestId("poster-fallback-concert")).toBeInTheDocument();
  });
});

