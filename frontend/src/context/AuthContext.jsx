import { createContext, useContext, useMemo, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("access_token"));

  async function login(email, password) {
    const response = await api.post("/login", { email, password });
    const nextToken = response.data.access_token;
    localStorage.setItem("access_token", nextToken);
    setToken(nextToken);
  }

  async function register(username, email, password) {
    return api.post("/register", { username, email, password });
  }

  function logout() {
    localStorage.removeItem("access_token");
    setToken(null);
  }

  const value = useMemo(() => ({
    token, isAuthenticated: Boolean(token), login, register, logout
  }), [token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}