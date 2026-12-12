import { useState } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import AuthSplitLayout from "../components/AuthSplitLayout";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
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

  async function handleLogin(credentials) {
    setLoading(true);
    setError("");
    try {
      const user = await login(credentials);
      addToast(`Signed in as ${user.name}`, "success");
      navigate(destination, { state: bookEventId ? { bookEventId } : undefined });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSplitLayout>
      <AuthForm mode="login" onSubmit={handleLogin} loading={loading} error={error} />
    </AuthSplitLayout>
  );
}
