import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import ToastContainer from "./components/ToastContainer";
import { AuthProvider } from "./context/AuthContext";
import { DiscoveryProvider } from "./context/DiscoveryContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { RouteWipe, useSmoothScroll } from "./motion";
import AdminPage from "./pages/AdminPage";
import EventsPage from "./pages/EventsPage";
import LoginPage from "./pages/LoginPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import RegisterPage from "./pages/RegisterPage";

function AppShell() {
  useSmoothScroll();
  const location = useLocation();

  return (
    <div className="relative min-h-screen bg-paper text-ink transition-colors duration-200 dark:bg-ink dark:text-paper">
      {/* Subtle SVG paper-grain texture overlay */}
      <div
        aria-hidden="true"
        className="paper-grain-overlay pointer-events-none fixed inset-0 z-50"
      />
      <Navbar />
      <main>
        <RouteWipe routeKey={location.pathname}>
          <Routes location={location}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/events"
              element={
                <ProtectedRoute>
                  <EventsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings"
              element={
                <ProtectedRoute>
                  <MyBookingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/events" replace />} />
          </Routes>
        </RouteWipe>
      </main>
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <DiscoveryProvider>
              <AppShell />
            </DiscoveryProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
