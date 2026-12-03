import { supabase } from "./client";
import { GOOGLE_SIGN_IN_ENABLED } from "./config";
// Never accept old Lovable Cloud tokens into the independent Supabase project.
export const lovable = {
  auth: {
    signInWithOAuth: async (provider: "google" | "lovable", opts?: { redirect_uri?: string }) => {
      if (provider !== "google" || !GOOGLE_SIGN_IN_ENABLED)
        return {
          error: new Error(
            "Este acceso social está pendiente de configuración en Supabase. Usa correo y contraseña.",
          ),
          redirected: false,
        };
      const result = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: opts?.redirect_uri ?? window.location.origin },
      });
      return { error: result.error, redirected: !result.error };
    },
  },
};
