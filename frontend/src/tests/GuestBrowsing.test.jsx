import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppShell } from "../App";
import { authApi, clearAuthSession, eventsApi } from "../api/client";
import { AuthProvider } from "../context/AuthContext";
import { DiscoveryProvider } from "../context/DiscoveryContext";
import { ThemeProvider } from "../context/ThemeContext";
import { ToastProvider } from "../context/ToastContext";

vi.mock("../api/client", async () => {
  const actual = await vi.importActual("../api/client");
  return {
    ...actual,
    authApi: {
      login: vi.fn(),
      register: vi.fn(),
    },
    eventsApi: {
      ...actual.eventsApi,
      listPublicUpcoming: vi.fn(),
      searchPublic: vi.fn(),
      listUpcoming: vi.fn(),
      search: vi.fn(),
      book: vi.fn(),
    },
  };
});

const SAMPLE_EVENTS = [
  {
    id: 1,
    code: "CON-GUEST-1",
    name: "Sunset Acoustic Live",
    venue: "Harbor Pavilion",
    category: "concert",
    starts_at: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
    price: "1499.00",
    seats_available: 20,
    image_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200",
  },
];

function renderApp(initialEntries = ["/"]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <DiscoveryProvider>
              <AppShell />
            </DiscoveryProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe("Guest browsing and auth booking handoff", () => {
  beforeEach(() => {
    clearAuthSession();
    vi.clearAllMocks();
    eventsApi.listPublicUpcoming.mockResolvedValue(SAMPLE_EVENTS);
    eventsApi.listUpcoming.mockResolvedValue(SAMPLE_EVENTS);
  });

  it("allows guests to browse upcoming events on / with Sign in and Register buttons only", async () => {
    renderApp(["/"]);

    expect(await screen.findByText("Recommended Events")).toBeInTheDocument();
    expect(screen.getAllByText("Sunset Acoustic Live").length).toBeGreaterThan(0);
    expect(eventsApi.listPublicUpcoming).toHaveBeenCalledTimes(1);
    expect(eventsApi.listUpcoming).not.toHaveBeenCalled();

    expect(screen.getByRole("link", { name: /^sign in$/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^register$/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /my bookings/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /admin/i })).not.toBeInTheDocument();
  });

  it("shows sign-in prompt instead of booking dialog when guest clicks Book now", async () => {
    const user = userEvent.setup();
    renderApp(["/"]);

    const bookBtn = await screen.findByRole("button", { name: /book now/i });
    await user.click(bookBtn);

    expect(screen.getByText("Please sign in to book tickets.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^sign in$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^register$/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/number of tickets/i)).not.toBeInTheDocument();
  });

  it("returns to dashboard and reopens the booking dialog after signing in from guest prompt", async () => {
    const user = userEvent.setup();
    authApi.login.mockResolvedValue({
      access_token: "test-jwt-token",
      user: { id: 10, name: "Alex Mercer", email: "alex@example.com", role: "user" },
    });

    renderApp(["/"]);

    await user.click(await screen.findByRole("button", { name: /book now/i }));
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(await screen.findByRole("heading", { name: /sign in to ticketpulse/i })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), "alex@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/number of tickets/i)).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: /confirm booking/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /my bookings/i })).toBeInTheDocument();
  });

  it("redirects guests visiting /my-bookings to /login", async () => {
    renderApp(["/my-bookings"]);

    expect(await screen.findByRole("heading", { name: /sign in to ticketpulse/i })).toBeInTheDocument();
  });
});
