import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import AuthSplitLayout from "../components/AuthSplitLayout";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/events" replace />;
  }

  async function handleLogin(credentials) {
    setLoading(true);
    setError("");
    try {
      const user = await login(credentials);
      addToast(`Signed in as ${user.name}`, "success");
      navigate("/events");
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
