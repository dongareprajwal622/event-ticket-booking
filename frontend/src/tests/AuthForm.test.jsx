import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import AuthForm from "../components/AuthForm";

describe("AuthForm", () => {
  it("submits login credentials when form is valid", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <AuthForm mode="login" onSubmit={onSubmit} loading={false} error="" />
      </MemoryRouter>
    );

    expect(screen.queryByLabelText(/full name/i)).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/email/i), "alice@example.com");
    await user.type(screen.getByLabelText(/password/i), "Password123!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      email: "alice@example.com",
      password: "Password123!",
    });
  });

  it("shows validation error on short password during registration", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <MemoryRouter>
        <AuthForm mode="register" onSubmit={onSubmit} loading={false} error="" />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/full name/i), "Alice");
    await user.type(screen.getByLabelText(/email/i), "alice@example.com");
    await user.type(screen.getByLabelText(/password/i), "123");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/at least 6 characters/i);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("displays server error message and disables submit while loading", () => {
    render(
      <MemoryRouter>
        <AuthForm
          mode="login"
          onSubmit={vi.fn()}
          loading={true}
          error="Invalid email or password"
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Invalid email or password");
    expect(screen.getByRole("button", { name: /signing in/i })).toBeDisabled();
  });
});

