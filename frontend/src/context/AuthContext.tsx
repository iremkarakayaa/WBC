import { createContext, useContext, useState, type ReactNode } from "react";
import { apiClient } from "@/services/api";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  last_login: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (name: string, email: string, password: string, role?: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = sessionStorage.getItem("wbc_user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email: string, password: string) => {
    try {
      const { data } = await apiClient.post("/auth/login", { email, password });
      const authUser: AuthUser = data.user;
      setUser(authUser);
      sessionStorage.setItem("wbc_user", JSON.stringify(authUser));
      return { ok: true };
    } catch (err: any) {
      const msg = err?.response?.data?.detail ?? "Giriş başarısız.";
      return { ok: false, error: msg };
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      await apiClient.post("/auth/register", { name, email, password });
      return { ok: true };
    } catch (err: any) {
      const msg = err?.response?.data?.detail ?? "Kayıt başarısız.";
      return { ok: false, error: msg };
    }
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem("wbc_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
