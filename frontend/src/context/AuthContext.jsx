import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);
const STORAGE_KEY = "ucar_etl_token";
const PROFILE_STORAGE_KEY = "ucar_etl_profile";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem(STORAGE_KEY) || "");
  const [profile, setProfile] = useState(() => {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { username: "", role: "", institution: "" };
    try {
      return JSON.parse(raw);
    } catch {
      return { username: "", role: "", institution: "" };
    }
  });

  function login(nextToken, userProfile) {
    setToken(nextToken);
    setProfile(userProfile || { username: "", role: "", institution: "" });
    localStorage.setItem(STORAGE_KEY, nextToken);
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(userProfile || {}));
  }

  function logout() {
    setToken("");
    setProfile({ username: "", role: "", institution: "" });
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PROFILE_STORAGE_KEY);
  }

  const value = useMemo(() => ({ token, profile, login, logout }), [token, profile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
