import { useState } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import AuthSplitLayout from "../components/AuthSplitLayout";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

export default function RegisterPage() {
  const { isAuthenticated, register, login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bookEventId = location.state?.bookEventId ?? searchParams.get("bookEventId");
  const destination = bookEventId ? `/?bookEventId=${bookEventId}` : "/";

  if (isAuthenticated) {
    return (
      <Navigate
        to={destination}
        state={bookEventId ? { bookEventId } : undefined}
        replace
      />
    );
  }

  async function handleRegister(payload) {
    setLoading(true);
    setError("");
    try {
      await register(payload);
      await login({ email: payload.email, password: payload.password });
      addToast("Account created! Welcome to TicketPulse.", "success");
      navigate(destination, { state: bookEventId ? { bookEventId } : undefined });
    } catch (err) {
      setError(err.message || "Unable to create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSplitLayout>
      <AuthForm mode="register" onSubmit={handleRegister} loading={loading} error={error} />
    </AuthSplitLayout>
  );
}
