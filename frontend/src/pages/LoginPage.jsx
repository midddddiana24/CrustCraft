import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

const demoCredentials = [
  { label: "Admin", email: "admin@crustburger.com", password: "admin123" },
  { label: "Customer", email: "demo@example.com", password: "demo123" },
  { label: "Rider", email: "rider@crustburger.com", password: "password123" },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, currentUser } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const destination = (user) =>
    user.role === "admin" ? "/admin" : user.role === "rider" ? "/rider" : "/";
  useEffect(() => {
    if (currentUser) navigate(destination(currentUser));
  }, [currentUser, navigate]);
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await login(formData.email, formData.password);
      if (result.success) navigate(destination(result.user));
      else setError(result.error || "Login failed. Please try again.");
    } catch {
      setError("We could not sign you in. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout
      title="Back for more?"
      description="Sign in to your CrustCraft account to find your favorites and keep up with your orders."
    >
      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
      <form className="auth-fields" onSubmit={handleSubmit} aria-busy={loading}>
        <label htmlFor="login-email">
          Email address
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            value={formData.email}
            onChange={(event) =>
              setFormData({ ...formData, email: event.target.value })
            }
          />
        </label>
        <label htmlFor="login-password">
          Password
          <div className="auth-password">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={formData.password}
              onChange={(event) =>
                setFormData({ ...formData, password: event.target.value })
              }
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>
        <button
          className="craft-button auth-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Signing in…" : "Sign in"} <ArrowRight size={17} />
        </button>
      </form>
      <div className="auth-demo">
        <p>Explore the school project with a demo account</p>
        <div>
          {demoCredentials.map((credential) => (
            <button
              key={credential.label}
              type="button"
              onClick={() =>
                setFormData({
                  email: credential.email,
                  password: credential.password,
                })
              }
            >
              {credential.label}
            </button>
          ))}
        </div>
      </div>
      <p className="auth-switch">
        New to the table? <Link to="/signup">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
