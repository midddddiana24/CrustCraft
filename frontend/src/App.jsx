import React, { useLayoutEffect, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ErrorBoundary from "./components/ErrorBoundary";
import useMediaQuery from "./hooks/useMediaQuery";

const HomePage = React.lazy(() => import("./pages/HomePage"));
const MenuPage = React.lazy(() => import("./pages/MenuPage"));
const OrderPage = React.lazy(() => import("./pages/OrderPage"));
const TrackOrderPage = React.lazy(() => import("./pages/TrackOrderPage"));
const OrderHistoryPage = React.lazy(() => import("./pages/OrderHistoryPage"));
const AboutPage = React.lazy(() => import("./pages/AboutPage"));
const FavoritesPage = React.lazy(() => import("./pages/FavoritesPage"));
const ProfilePage = React.lazy(() => import("./pages/ProfilePage"));
const LoginPage = React.lazy(() => import("./pages/LoginPage"));
const SignupPage = React.lazy(() => import("./pages/SignupPage"));
const CartPage = React.lazy(() => import("./pages/CartPage"));
const NotFoundPage = React.lazy(() => import("./pages/NotFoundPage"));
const AdminDashboard = React.lazy(() => import("./pages/AdminDashboard"));
const RiderDashboard = React.lazy(() => import("./pages/RiderDashboard"));

const LoadingFallback = () => (
  <div
    style={{
      color: "white",
      padding: "40px",
      textAlign: "center",
      background: "#0A0A0A",
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <div>
      <div style={{ fontSize: "48px", marginBottom: "16px" }}>🍕</div>
      <p>Loading...</p>
    </div>
  </div>
);

function AppContent() {
  const location = useLocation();
  useLayoutEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname, location.hash]);
  const isAdminRoute = location.pathname === "/admin";
  const isRiderRoute = location.pathname === "/rider";

  if (isAdminRoute) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </Suspense>
    );
  }

  if (isRiderRoute) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/rider" element={<RiderDashboard />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div
      className={`customer-shell ${location.pathname === "/" ? "customer-shell--home" : ""}`}
    >
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} style={{ flex: 1 }}>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/order" element={<OrderPage />} />
            <Route path="/track" element={<TrackOrderPage />} />
            <Route path="/history" element={<OrderHistoryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion={reducedMotion ? "always" : "never"}>
        <AuthProvider>
          <Router
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <AppContent />
          </Router>
        </AuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
