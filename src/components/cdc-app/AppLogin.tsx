import { GOOGLE_SIGN_IN_ENABLED } from "@/lib/supabase/config";
import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAccess } from "@/components/carsystem/AccessProvider";
import { supabase } from "@/lib/supabase/client";
import { lovable } from "@/lib/supabase/social";
import { Button } from "@/components/ui/button";
export function AppLogin({ perfil }: { perfil: string }) {
  const { signedIn, role, loading } = useAccess();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!loading && signedIn) {
      if (perfil === "asesor" && role === "guest") {
        setMessage("Esta cuenta no tiene permisos comerciales. Puedes continuar como cliente.");
        return;
      }
      void navigate({
        to: role === "admin" ? "/app/admin" : role === "advisor" ? "/app/asesor" : "/app/portal",
      });
    }
  }, [signedIn, loading, role, perfil, navigate]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const r =
        mode === "signup"
          ? await supabase.auth.signUp({
              email,
              password,
              options: {
                data: { display_name: name },
                emailRedirectTo: `${window.location.origin}/app/acceso`,
              },
            })
          : await supabase.auth.signInWithPassword({ email, password });
      if (r.error) setMessage(r.error.message);
      else if (mode === "signup")
        setMessage("Revisa tu correo para confirmar la cuenta antes de iniciar sesión.");
    } catch {
      setMessage("No se pudo conectar. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  async function reset() {
    if (!email) {
      setMessage("Escribe tu correo primero.");
      return;
    }
    const r = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setMessage(
      r.error
        ? "No se pudo enviar la recuperación."
        : "Revisa tu correo para recuperar la contraseña.",
    );
  }
  async function social(provider: "google" | "lovable") {
    const r = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/app/acceso`,
    });
    if (r.error) setMessage("No se pudo iniciar sesión.");
  }
  return (
    <section className="mx-auto max-w-md py-6">
      <p className="font-mono text-accent">CDC · ACCESO SEGURO</p>
      <h1 className="mt-3 text-2xl">
        {perfil === "asesor"
          ? "Acceso comercial"
          : mode === "signup"
            ? "Crear cuenta de cliente"
            : "Bienvenido a CDC"}
      </h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "signup" && (
          <label className="block">
            Nombre
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border border-input bg-background p-3"
            />
          </label>
        )}
        <label className="block">
          Correo
          <input
            required
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full border border-input bg-background p-3"
          />
        </label>
        <label className="block">
          Contraseña
          <input
            required
            minLength={8}
            type="password"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full border border-input bg-background p-3"
          />
        </label>
        <Button disabled={busy || signedIn} className="w-full">
          {busy ? "Conectando…" : mode === "signup" ? "Crear cuenta" : "Entrar a la App"}
        </Button>
      </form>
      <div className="mt-3 flex flex-wrap justify-between">
        <Button variant="link" onClick={reset}>
          Olvidé mi contraseña
        </Button>
        <Button variant="link" onClick={() => setMode(mode === "signup" ? "login" : "signup")}>
          {mode === "signup" ? "Ya tengo cuenta" : "Registrarme como cliente"}
        </Button>
      </div>
      {GOOGLE_SIGN_IN_ENABLED && (
        <div className="mt-4 grid gap-3">
          <Button variant="outline" onClick={() => social("google")}>
            Entrar con Google
          </Button>
        </div>
      )}
      {message && (
        <p role="status" className="mt-4 text-sm text-accent">
          {message}
        </p>
      )}
    </section>
  );
}
