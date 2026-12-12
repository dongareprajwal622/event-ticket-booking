import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  HorizontalScrollSection,
  Preloader,
  Reveal,
  RollingNumber,
  ScrollPinned,
  resetPreloaderSessionForTest,
} from "../motion";

function mockMatchMedia({ reduced = false, desktop = true } = {}) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches:
      query === "(prefers-reduced-motion: reduce)"
        ? reduced
        : query === "(min-width: 768px)"
          ? desktop
          : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

describe("Motion primitives reduced-motion & mobile fallback", () => {
  afterEach(() => {
    mockMatchMedia({ reduced: false, desktop: true });
  });

  it("Reveal falls back to simple fade when prefers-reduced-motion is enabled", () => {
    mockMatchMedia({ reduced: true, desktop: true });
    render(<Reveal text="What's on in Pune" as="h2" />);

    const heading = screen.getByRole("heading", { name: "What's on in Pune" });
    expect(heading).toBeInTheDocument();
    expect(heading.closest("[data-reduced-motion='true']")).toBeInTheDocument();
  });

  it("ScrollPinned disables pinning when prefers-reduced-motion is enabled or on mobile", () => {
    mockMatchMedia({ reduced: true, desktop: true });
    const { container, rerender } = render(
      <ScrollPinned>{() => <div>Hero content</div>}</ScrollPinned>
    );
    expect(container.querySelector("[data-pinned='false']")).toBeInTheDocument();

    mockMatchMedia({ reduced: false, desktop: false });
    rerender(<ScrollPinned>{() => <div>Hero content</div>}</ScrollPinned>);
    expect(container.querySelector("[data-pinned='false']")).toBeInTheDocument();
  });

  it("HorizontalScrollSection falls back to native horizontal swipe on reduced-motion or mobile", () => {
    mockMatchMedia({ reduced: true, desktop: true });
    const { container, rerender } = render(
      <HorizontalScrollSection header={<h2>This month in Pune</h2>}>
        <div key="1">Poster 1</div>
        <div key="2">Poster 2</div>
        <div key="3">Poster 3</div>
      </HorizontalScrollSection>
    );

    expect(container.querySelector("[data-horizontal-mode='native']")).toBeInTheDocument();
    expect(screen.getByText("Poster 1")).toBeInTheDocument();

    mockMatchMedia({ reduced: false, desktop: false });
    rerender(
      <HorizontalScrollSection header={<h2>This month in Pune</h2>}>
        <div key="1">Poster 1</div>
        <div key="2">Poster 2</div>
        <div key="3">Poster 3</div>
      </HorizontalScrollSection>
    );
    expect(container.querySelector("[data-horizontal-mode='native']")).toBeInTheDocument();
  });

  it("Preloader is disabled under prefers-reduced-motion and skippable otherwise", async () => {
    const user = userEvent.setup();
    resetPreloaderSessionForTest();
    mockMatchMedia({ reduced: true, desktop: true });
    const { unmount } = render(<Preloader />);
    expect(screen.queryByTestId("intro-preloader")).not.toBeInTheDocument();
    unmount();

    resetPreloaderSessionForTest();
    mockMatchMedia({ reduced: false, desktop: true });
    render(<Preloader />);
    expect(screen.getByTestId("intro-preloader")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /skip intro/i }));
    await waitFor(() => {
      expect(screen.queryByTestId("intro-preloader")).not.toBeInTheDocument();
    });
  });

  it("RollingNumber marks reduced motion cleanly while preserving final text", () => {
    mockMatchMedia({ reduced: true, desktop: true });
    const { container } = render(<RollingNumber value="$49.50" />);
    expect(screen.getByText("$49.50")).toBeInTheDocument();
    expect(container.querySelector("[data-reduced-motion='true']")).toBeInTheDocument();
  });
});

