import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

export default function SignupPage() {
  const navigate = useNavigate();
  const { signup, currentUser } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (currentUser) navigate("/");
  }, [currentUser, navigate]);
  const update = (event) =>
    setFormData((old) => ({ ...old, [event.target.name]: event.target.value }));
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const { confirmPassword, ...details } = formData;
      const result = await signup(details);
      if (result.success) navigate("/");
      else
        setError(
          result.error || "We could not create your account. Please try again.",
        );
    } catch {
      setError("We could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout
      title="A seat at the table."
      description="Create your CrustCraft account. Your next favorite bite is waiting."
    >
      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
      <form className="auth-fields" onSubmit={handleSubmit} aria-busy={loading}>
        <label htmlFor="signup-name">
          Full name
          <input
            id="signup-name"
            name="name"
            autoComplete="name"
            required
            value={formData.name}
            onChange={update}
          />
        </label>
        <label htmlFor="signup-email">
          Email address
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={formData.email}
            onChange={update}
          />
        </label>
        <div className="auth-fields-grid">
          <label htmlFor="signup-phone">
            Phone (optional)
            <input
              id="signup-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={formData.phone}
              onChange={update}
            />
          </label>
          <label htmlFor="signup-address">
            Address (optional)
            <input
              id="signup-address"
              name="address"
              autoComplete="street-address"
              value={formData.address}
              onChange={update}
            />
          </label>
        </div>
        <label htmlFor="signup-password">
          Password
          <div className="auth-password">
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={6}
              aria-describedby="signup-password-help"
              required
              value={formData.password}
              onChange={update}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide passwords" : "Show passwords"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>
        <span
          id="signup-password-help"
          className="auth-optional auth-password-help"
        >
          Use at least 6 characters.
        </span>
        <label htmlFor="signup-confirm">
          Confirm password
          <input
            id="signup-confirm"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={formData.confirmPassword}
            onChange={update}
          />
        </label>
        <button
          className="craft-button auth-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Creating your account…" : "Create account"}{" "}
          <ArrowRight size={17} />
        </button>
      </form>
      <p className="auth-switch">
        Already at the table? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
