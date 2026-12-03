import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createAppClient } from "./client";

export const requireSupabaseAuth = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const bearer = getRequest().headers.get("authorization");
    if (!bearer?.startsWith("Bearer ")) throw new Error("Inicia sesión para continuar");
    const token = bearer.slice(7);
    const supabase = createAppClient(token);
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) throw new Error("La sesión no es válida. Inicia sesión de nuevo.");
    return next({ context: { supabase, userId: data.user.id } });
  },
);
