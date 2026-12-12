import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/events" replace />;
  }

  async function handleRegister(payload) {
    setLoading(true);
    setError("");
    try {
      await register(payload);
      addToast("Account created! Please sign in.", "success");
      navigate("/login");
    } catch (err) {
      setError(err.message || "Unable to create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10">
      <AuthForm mode="register" onSubmit={handleRegister} loading={loading} error={error} />
    </div>
  );
}

