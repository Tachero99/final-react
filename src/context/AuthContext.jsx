"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";

const AuthContext = createContext(null);

const API_AUTH = "http://localhost:3001/api/auth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = window.localStorage.getItem("auth");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.user && parsed?.token) {
          setUser(parsed.user);
          setToken(parsed.token);
          setIsAuthenticated(true);
        }
      }
    } catch (err) {
      console.error("Error leyendo auth desde localStorage:", err);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const saveSession = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    setIsAuthenticated(true);

    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        "auth",
        JSON.stringify({ user: userData, token: jwtToken })
      );
    }
  };

  const clearSession = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);

    if (typeof window !== "undefined") {
      window.localStorage.removeItem("auth");
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const res = await fetch(`${API_AUTH}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg =
          data?.message ||
          (res.status === 409
            ? "El email ya está registrado"
            : "Error al registrarse");
        toast.error(msg);
        console.error("Error en register:", data);
        return false;
      }

      // YA NO guardamos sesión acá
      // saveSession(data.user, data.token);

      toast.success(
        "Usuario registrado correctamente. Ahora podés iniciar sesión."
      );
      return true;
    } catch (error) {
      console.error("Error en register:", error);
      toast.error("Error de conexión al registrarse");
      return false;
    }
  };

  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_AUTH}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg =
          data?.message ||
          (res.status === 401
            ? "Credenciales inválidas"
            : "Error al iniciar sesión");
        toast.error(msg);
        console.error("Error en login:", data);
        return false;
      }

      saveSession(data.user, data.token);
      toast.success("Sesión iniciada");
      return true;
    } catch (error) {
      console.error("Error en login:", error);
      toast.error("Error de conexión al iniciar sesión");
      return false;
    }
  };

  const logout = () => {
    clearSession();
    toast.info("Sesión cerrada");
  };

  const value = {
    user,
    token,
    isAuthenticated,
    isHydrated,
    register,
    login,
    logout,
  };

  if (!isHydrated) {
    return null;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return ctx;
}

