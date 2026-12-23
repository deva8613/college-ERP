import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function Login() {
  const { login, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "", rememberMe: false });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);

    try {
      const result = await login(form);
      const nextPath = location.state?.from?.pathname || "/dashboard";
      navigate(nextPath, { replace: true, state: { message: result.message } });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-brand-panel">
        <div className="auth-brand">
          <span className="auth-logo" aria-hidden="true">🎓</span>
          <span>College ERP</span>
        </div>
        <div className="auth-brand-copy">
          <p className="auth-eyebrow">CAMPUS ADMINISTRATION</p>
          <h1>One campus.<br />Everything in sync.</h1>
          <p>Manage your college operations with clarity, confidence, and care.</p>
        </div>
        <p className="auth-brand-footer">College Management System</p>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-card-heading">
            <span className="auth-card-icon" aria-hidden="true">✦</span>
            <p className="auth-eyebrow">WELCOME BACK</p>
            <h2>Sign in to your account</h2>
            <p>Enter your details to continue to your workspace.</p>
          </div>

          {error && <p className="auth-alert auth-alert-error" role="alert">{error}</p>}
          {authError && <p className="auth-alert auth-alert-error" role="alert">{authError}</p>}
          {info && <p className="auth-alert auth-alert-info" role="status">{info}</p>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="auth-field">
              <span>Email address</span>
              <input
                autoComplete="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@college.edu"
                required
              />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <span className="auth-password-wrap">
                <input
                  autoComplete="current-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="auth-show-password"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </span>
            </label>

            <div className="auth-form-options">
              <label className="auth-checkbox">
                <input
                  checked={form.rememberMe}
                  name="rememberMe"
                  onChange={handleChange}
                  type="checkbox"
                />
                <span>Remember me</span>
              </label>
              <button
                className="auth-inline-link"
                onClick={() => setInfo("For a password reset, please contact your ERP administrator.")}
                type="button"
              >
                Forgot password?
              </button>
            </div>

            <button className="auth-submit" disabled={submitting} type="submit">
              {submitting ? "Signing in..." : "Sign in"}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="auth-switch">
            New to College ERP? <Link to="/register">Create a new account</Link>
          </p>
          <p className="auth-security-note">Secure access for your college community</p>
        </div>
      </section>
    </main>
  );
}
