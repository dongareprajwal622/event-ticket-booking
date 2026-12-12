import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { useMotionPrefs } from "../motion";
import { Button, Card, Input } from "./ui";

export default function AuthForm({ mode, onSubmit, loading, error }) {
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");
  const { prefersReduced } = useMotionPrefs();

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
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReduced ? 0.12 : 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-md"
    >
      <Card className="p-7 sm:p-9">
        <div className="mb-6">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-signal">
            {isRegister ? "Create account" : "Welcome back"}
          </span>
          <h1 className="mt-1.5 font-display text-4xl uppercase tracking-tight text-ink dark:text-bone">
            {isRegister ? "Join the list." : "Step inside."}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {isRegister
              ? "Sign up to book live concerts, sports, and theatre across Pune."
              : "Sign in to check tonight's lineup and your ticket stubs."}
          </p>
        </div>

        {activeError && (
          <div
            role="alert"
            className="mb-5 rounded border border-signal bg-signal/10 px-4 py-3 text-sm font-medium text-signal"
          >
            {activeError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {isRegister && (
            <Input
              id="auth-name"
              label="Full name"
              variant="underline"
              icon={User}
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Kulkarni"
            />
          )}

          <Input
            id="auth-email"
            label="Email address"
            variant="underline"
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
            variant="underline"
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
                className="rounded p-1 text-muted transition-colors hover:text-signal focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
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

        <p className="mt-6 border-t border-ink/15 pt-5 text-center text-sm text-muted dark:border-bone/15">
          {isRegister ? (
            <>
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-signal underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </>
          ) : (
            <>
              New to TicketPulse?{" "}
              <Link
                to="/register"
                className="font-semibold text-signal underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </>
          )}
        </p>
      </Card>
    </motion.div>
  );
}
