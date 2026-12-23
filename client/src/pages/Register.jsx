import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function passwordScore(password) {
  if (!password) return 0;
  return [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
}

export default function Register() {
  const { register, authError } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "staff",
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const score = passwordScore(form.password);
  const strength = ["", "Weak", "Fair", "Good", "Strong"][score];

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await register(form);
      navigate("/dashboard", { replace: true, state: { message: result.message } });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-screen auth-screen-register">
      <section className="auth-brand-panel">
        <div className="auth-brand">
          <span className="auth-logo" aria-hidden="true">🎓</span>
          <span>College ERP</span>
        </div>
        <div className="auth-brand-copy">
          <p className="auth-eyebrow">YOUR CAMPUS, CONNECTED</p>
          <h1>Make room for<br />better work.</h1>
          <p>Create your staff account to access the College Management System dashboard.</p>
        </div>
        <p className="auth-brand-footer">A smarter way to manage campus life</p>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card auth-card-register">
          <div className="auth-card-heading">
            <span className="auth-card-icon" aria-hidden="true">✦</span>
            <p className="auth-eyebrow">GET STARTED</p>
            <h2>Create your account</h2>
            <p>Set up your staff access in a few simple steps.</p>
          </div>

          {error && <p className="auth-alert auth-alert-error" role="alert">{error}</p>}
          {authError && <p className="auth-alert auth-alert-error" role="alert">{authError}</p>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="auth-field">
              <span>Full name</span>
              <input
                autoComplete="name"
                maxLength={100}
                name="fullName"
                onChange={handleChange}
                placeholder="Your full name"
                required
                value={form.fullName}
              />
            </label>

            <div className="auth-field-row">
              <label className="auth-field">
                <span>Email address</span>
                <input
                  autoComplete="email"
                  maxLength={254}
                  name="email"
                  onChange={handleChange}
                  placeholder="you@college.edu"
                  required
                  type="email"
                  value={form.email}
                />
              </label>
              <label className="auth-field">
                <span>Phone number</span>
                <input
                  autoComplete="tel"
                  maxLength={20}
                  name="phone"
                  onChange={handleChange}
                  pattern="[0-9+(). -]{7,20}"
                  placeholder="+1 555 0100"
                  required
                  type="tel"
                  value={form.phone}
                />
              </label>
            </div>

            <label className="auth-field">
              <span>Account role</span>
              <select name="role" onChange={handleChange} value={form.role}>
                <option value="staff">Staff — read-only dashboard</option>
              </select>
              <small>Administrator accounts are provisioned by an authorized administrator.</small>
            </label>

            <label className="auth-field">
              <span>Password</span>
              <span className="auth-password-wrap">
                <input
                  autoComplete="new-password"
                  maxLength={72}
                  minLength={8}
                  name="password"
                  onChange={handleChange}
                  placeholder="At least 8 characters"
                  required
                  type={showPasswords ? "text" : "password"}
                  value={form.password}
                />
                <button
                  aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                  className="auth-show-password"
                  onClick={() => setShowPasswords((visible) => !visible)}
                  type="button"
                >
                  {showPasswords ? "Hide" : "Show"}
                </button>
              </span>
              <span className="password-strength" aria-live="polite">
                <span className="password-strength-track">
                  <span className={`password-strength-fill strength-${score}`} />
                </span>
                <span>{form.password ? `${strength} password` : "Use 8+ characters with mixed character types"}</span>
              </span>
            </label>

            <label className="auth-field">
              <span>Confirm password</span>
              <input
                autoComplete="new-password"
                maxLength={72}
                minLength={8}
                name="confirmPassword"
                onChange={handleChange}
                placeholder="Enter your password again"
                required
                type={showPasswords ? "text" : "password"}
                value={form.confirmPassword}
              />
            </label>

            <button className="auth-submit" disabled={submitting} type="submit">
              {submitting ? "Creating account..." : "Create account"}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
          <p className="auth-security-note">Your password is securely encrypted</p>
        </div>
      </section>
    </main>
  );
}
