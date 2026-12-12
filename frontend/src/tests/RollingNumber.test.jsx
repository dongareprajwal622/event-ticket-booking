import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import RollingNumber from "../motion/RollingNumber";

describe("RollingNumber", () => {
  it("renders numeric and formatted currency values and updates cleanly", () => {
    const { rerender } = render(<RollingNumber value={42} />);
    expect(screen.getByText("42")).toBeInTheDocument();

    rerender(<RollingNumber value="$120.00" />);
    expect(screen.getByText("$120.00")).toBeInTheDocument();

    rerender(<RollingNumber value="$155.50" />);
    expect(screen.getByText("$155.50")).toBeInTheDocument();
  });
});

