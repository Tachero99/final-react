"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const { isAuthenticated, user, login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("admin@test.com");
  const [password, setPassword] = useState("1234");

  useEffect(() => {
    if (isAuthenticated && user) {
      router.push("/tasks");
    }
  }, [isAuthenticated, user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await login(email, password);
    if (ok) router.push("/tasks");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Login - ToDo</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="****"
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Iniciar sesión
          </button>
        </form>

        <p className="auth-footer-text">
          ¿No tenés cuenta?{" "}
          <Link href="/register" className="auth-link">
            Registrate acá
          </Link>
        </p>
      </div>
    </div>
  );
}
