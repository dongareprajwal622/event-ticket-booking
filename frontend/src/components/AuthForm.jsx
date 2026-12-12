import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { Button, Card, Input } from "./ui";

export default function AuthForm({ mode, onSubmit, loading, error }) {
  const isRegister = mode === "register";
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
    <Card className="w-full max-w-md p-6 sm:p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-txt-light dark:text-txt-dark sm:text-3xl">
          {isRegister ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-1.5 text-sm text-txt-mutedLight dark:text-txt-mutedDark">
          {isRegister
            ? "Sign up to discover live events and reserve seats in seconds."
            : "Sign in to explore upcoming shows and manage your passes."}
        </p>
      </div>

      {activeError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-2xl border border-tone-rose/30 bg-tone-rose/10 px-4 py-3 text-sm text-tone-rose"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{activeError}</span>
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
            placeholder="Jane Doe"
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
              className="rounded-lg p-1 text-txt-mutedLight transition hover:text-txt-light focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo dark:text-txt-mutedDark dark:hover:text-txt-dark"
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

      <p className="mt-6 text-center text-sm text-txt-mutedLight dark:text-txt-mutedDark">
        {isRegister ? (
          <>
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-accent-indigo hover:text-accent-pink dark:text-brand-400"
            >
              Sign in
            </Link>
          </>
        ) : (
          <>
            New to TicketPulse?{" "}
            <Link
              to="/register"
              className="font-semibold text-accent-indigo hover:text-accent-pink dark:text-brand-400"
            >
              Create an account
            </Link>
          </>
        )}
      </p>
    </Card>
  );
}
