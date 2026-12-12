import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Header from "../components/Header";
import { AuthContext } from "../context/AuthContext";
import { DiscoveryProvider } from "../context/DiscoveryContext";

function renderHeader({ user = { name: "Alex Mercer", email: "alex@example.com", role: "user" } } = {}) {
  const logout = vi.fn();
  render(
    <MemoryRouter initialEntries={["/events"]}>
      <AuthContext.Provider
        value={{
          isAuthenticated: Boolean(user),
          isAdmin: user?.role === "admin",
          user,
          logout,
        }}
      >
        <DiscoveryProvider>
          <Header />
        </DiscoveryProvider>
      </AuthContext.Provider>
    </MemoryRouter>
  );
  return { logout };
}

describe("Header user dropdown menu", () => {
  it("opens solid user dropdown with profile info, My Bookings, Sign out, and closes on Escape/outside click", async () => {
    const user = userEvent.setup();
    const { logout } = renderHeader();

    const trigger = screen.getByRole("button", { name: /account menu/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const menu = screen.getByRole("menu");
    expect(menu).toHaveClass("bg-surface", "rounded-xl", "shadow-lg", "z-50", "min-w-[260px]", "p-4");
    expect(screen.getByText("alex@example.com")).toBeInTheDocument();
    expect(screen.getByText("user")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /my bookings/i })).toBeInTheDocument();

    // Closes on Escape
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    // Re-open and close on outside click
    await user.click(trigger);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await user.click(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    // Re-open and click Sign out
    await user.click(trigger);
    await user.click(screen.getByRole("menuitem", { name: /sign out/i }));
    expect(logout).toHaveBeenCalled();
  });
});
