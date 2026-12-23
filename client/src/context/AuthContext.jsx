import { useEffect, useMemo, useState } from "react";
import { API, request } from "../api";
import AuthContext from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;

    request(`${API}/auth/me`)
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (active) {
          setUser(null);
          if (error.status !== 401) setAuthError(error.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const result = await request(`${API}/auth/login`, {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    setAuthError("");
    setUser(result.user);
    return result;
  }

  async function register(details) {
    const result = await request(`${API}/auth/register`, {
      method: "POST",
      body: JSON.stringify(details),
    });
    setAuthError("");
    setUser(result.user);
    return result;
  }

  async function logout() {
    try {
      await request(`${API}/auth/logout`, { method: "POST" });
    } finally {
      setUser(null);
    }
  }

  const value = useMemo(
    () => ({ user, loading, authError, login, register, logout }),
    [user, loading, authError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
