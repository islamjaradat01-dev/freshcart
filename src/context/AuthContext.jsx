import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { useQueryClient } from "@tanstack/react-query";
import { verifyToken } from "../api/auth.api";
import { TOKEN_KEY } from "../api/axiosInstance";

const USER_KEY = "userData";
const AuthContext = createContext(null);

function readUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) ?? null;
  } catch {
    return null;
  }
}

function decode(token) {
  try {
    return token ? jwtDecode(token) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readUser);
  const [verifying, setVerifying] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const decoded = useMemo(() => decode(token), [token]);
  const userId = decoded?.id ?? null;

  const saveSession = useCallback((newToken, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    if (newUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(newUser));
      setUser(newUser);
    }
  }, []);

  const updateUser = useCallback((newUser) => {
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  // Validate the stored token once when the app starts (or when a new token is saved).
  useEffect(() => {
    if (!token) {
      setVerifying(false);
      return;
    }
    let cancelled = false;
    verifyToken()
      .then((res) => {
        if (cancelled) return;
        setUser((prev) => {
          if (prev?.name) return prev;
          const next = { name: res?.decoded?.name ?? decode(token)?.name ?? "User", role: res?.decoded?.role };
          localStorage.setItem(USER_KEY, JSON.stringify(next));
          return next;
        });
      })
      .catch((err) => {
        if (!cancelled && err?.response) logout();
      })
      .finally(() => !cancelled && setVerifying(false));
    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const value = useMemo(
    () => ({ token, user, userId, isLoggedIn: Boolean(token), verifying, saveSession, updateUser, logout }),
    [token, user, userId, verifying, saveSession, updateUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
