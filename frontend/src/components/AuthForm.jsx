import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { Button, Card, Input } from "./ui";

export default function AuthForm({ mode, onSubmit, loading, error }) {
  const isRegister = mode === "register";
  const { search, state } = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  const activeError = validationError || error;

  async function handleSubmit(e) {
    e.preventDefault();
    setValidationError("");

    const trimmedEmail = email.trim();
    if (isRegister && !name.trim()) {
      setValidationError("Full name is required.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setValidationError("Please enter a valid email address.");
      return;
    }
    if (isRegister ? password.length < 6 : password.length === 0) {
      setValidationError(
        isRegister ? "Password must be at least 6 characters." : "Password is required."
      );
      return;
    }

    const payload = isRegister
      ? { name: name.trim(), email: trimmedEmail, password }
      : { email: trimmedEmail, password };
    await onSubmit(payload);
  }

  return (
    <div className="w-full max-w-md">
      <Card className="p-8 shadow-sm">
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm bg-accent" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider text-accent">
              {isRegister ? "Create account" : "Welcome back"}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-primary">
            {isRegister ? "Create your TicketPulse account" : "Sign in to TicketPulse"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {isRegister
              ? "Sign up to book live concerts, sports, conferences, and theatre."
              : "Sign in to explore upcoming events and manage your bookings."}
          </p>
        </div>

        {activeError && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-accent bg-accent/10 px-4 py-3 text-sm font-medium text-accent-hover"
          >
            {activeError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {isRegister && (
            <Input
              id="auth-name"
              label="Full name"
              icon={User}
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Mercer"
            />
          )}

          <Input
            id="auth-email"
            label="Email address"
            icon={Mail}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <Input
            id="auth-password"
            label="Password"
            icon={Lock}
            type={showPassword ? "text" : "password"}
            autoComplete={isRegister ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={isRegister ? "At least 6 characters" : "Enter your password"}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide secret input" : "Reveal secret input"}
                className="rounded p-1 text-muted transition-colors hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            }
          />

          <Button type="submit" loading={loading} size="lg" className="mt-2 w-full">
            {loading
              ? isRegister
                ? "Creating account..."
                : "Signing in..."
              : isRegister
                ? "Create account"
                : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 border-t border-default pt-5 text-center text-sm text-muted">
          {isRegister ? (
            <>
              Already have an account?{" "}
              <Link
                to={`/login${search}`}
                state={state}
                className="font-semibold text-accent hover:text-accent-hover"
              >
                Sign in
              </Link>
            </>
          ) : (
            <>
              New to TicketPulse?{" "}
              <Link
                to={`/register${search}`}
                state={state}
                className="font-semibold text-accent hover:text-accent-hover"
              >
                Create an account
              </Link>
            </>
          )}
        </p>
      </Card>
    </div>
  );
}
