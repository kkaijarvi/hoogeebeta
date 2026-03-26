"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

type AdminContextValue = {
  isAuthenticated: boolean;
  teamId: string | null;
  /** Viimeksi syötetty salasana, lähetetään API:lle. */
  password: string | null;
  /** Odotettu salasana: seuran etusivulla "ADMIN", joukkuenäkymässä teamId. */
  expectedPassword: string;
  error: string | null;
  login: (input: string) => boolean;
  logout: () => void;
  clearError: () => void;
};

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

type AdminProviderProps = {
  children: ReactNode;
  teamId: string | null;
  /** Seuran etusivun admin-salasana. Oletus "ADMIN". */
  adminPassword?: string;
};

export function AdminProvider({
  children,
  teamId,
  adminPassword = "ADMIN",
}: AdminProviderProps) {
  const expectedPassword = teamId ?? adminPassword;
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const login = (input: string) => {
    const trimmed = input.trim();
    if (!trimmed) {
      setError("Syötä salasana.");
      return false;
    }
    if (trimmed === expectedPassword) {
      setIsAuthenticated(true);
      setPassword(trimmed);
      setError(null);
      if (!teamId && typeof sessionStorage !== "undefined") {
        sessionStorage.setItem("hoogee-admin", "1");
      }
      return true;
    }
    setError("Väärä salasana.");
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setPassword(null);
    setError(null);
    if (!teamId && typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("hoogee-admin");
    }
  };

  const clearError = () => setError(null);

  const value: AdminContextValue = {
    isAuthenticated,
    teamId,
    password,
    expectedPassword,
    error,
    login,
    logout,
    clearError,
  };

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin tulee kutsua AdminProviderin sisällä.");
  }
  return ctx;
}

