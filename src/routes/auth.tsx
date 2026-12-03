import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase/client";
import { lovable } from "@/lib/supabase/social";
import { GOOGLE_SIGN_IN_ENABLED } from "@/lib/supabase/config";
import { useAccess } from "@/components/carsystem/AccessProvider";
export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Acceso equipo — CDC" },
      { name: "description", content: "Acceso seguro para asesores y administradores Carsystem." },
    ],
  }),
  component: Auth,
});
function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { signedIn, loading } = useAccess();
  useEffect(() => {
    if (!loading && signedIn) void navigate({ to: "/" });
  }, [signedIn, loading, navigate]);
  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage("No se pudo iniciar sesión. Revisa tu correo y contraseña.");
      else await navigate({ to: "/" });
    } catch {
      setMessage("No se pudo conectar. Inténtalo nuevamente.");
    } finally {
      setBusy(false);
    }
  }
  async function reset() {
    if (!email) {
      setMessage("Escribe tu correo primero.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setMessage(
        error
          ? "No se pudo enviar el correo. Contacta al administrador."
          : "Revisa tu correo para establecer una contraseña.",
      );
    } catch {
      setMessage("No se pudo conectar.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-chrome text-3xl">Acceso del equipo</h1>
      <p className="mt-3 text-muted-foreground">Asesores y administradores</p>
      <form onSubmit={login} className="mt-6 space-y-4">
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
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full border border-input bg-background p-3"
          />
        </label>
        <Button disabled={busy} className="w-full">
          Entrar
        </Button>
      </form>
      <Button variant="link" disabled={busy} onClick={reset}>
        Olvidé mi contraseña
      </Button>
      {GOOGLE_SIGN_IN_ENABLED ? (
        <Button
          variant="outline"
          className="w-full"
          onClick={async () => {
            const r = await lovable.auth.signInWithOAuth("google", {
              redirect_uri: `${window.location.origin}/auth`,
            });
            if (r.error) setMessage(r.error.message);
          }}
        >
          Entrar con Google
        </Button>
      ) : (
        <p className="mt-3 text-xs text-muted-foreground">
          El acceso con Google está pendiente de habilitación. Si tu cuenta solo usaba Google,
          solicita una contraseña con tu mismo correo.
        </p>
      )}
      {message && (
        <p role="status" className="mt-4 text-sm text-accent">
          {message}
        </p>
      )}
      <Button asChild variant="link" className="mt-6">
        <Link to="/boceto">Portal público</Link>
      </Button>
    </section>
  );
}
