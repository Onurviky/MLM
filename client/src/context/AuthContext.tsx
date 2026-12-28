import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { clearGuestCart, readGuestCart } from "@/lib/guestCart";
import type { User } from "@/types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  /** Pasa a la cuenta lo que se agrego al carrito sin sesion. */
  async function signedIn(next: User) {
    const items = readGuestCart();
    if (items.length > 0) {
      try {
        await api.post("/cart/merge", { items });
        clearGuestCart();
      } catch {
        // Si falla, el carrito queda en el navegador y se vuelve a intentar en el proximo ingreso.
      }
    }
    setUser(next);
    queryClient.invalidateQueries({ queryKey: ["cart"] });
  }

  useEffect(() => {
    api
      .get<{ user: User }>("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const data = await api.post<{ user: User }>("/auth/login", { email, password });
    await signedIn(data.user);
  }

  async function register(name: string, email: string, password: string) {
    const data = await api.post<{ user: User }>("/auth/register", { name, email, password });
    await signedIn(data.user);
  }

  async function loginWithGoogle(credential: string) {
    const data = await api.post<{ user: User }>("/auth/google", { credential });
    await signedIn(data.user);
  }

  async function logout() {
    await api.post("/auth/logout");
    setUser(null);
    queryClient.removeQueries({ queryKey: ["cart"] });
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
}
