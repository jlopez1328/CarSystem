import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { SUPABASE_URL } from "./config";
let instance: ReturnType<typeof createClient<Database>> | undefined;
export const supabaseAdmin = new Proxy({} as ReturnType<typeof createClient<Database>>, {
  get(_, property, receiver) {
    const key = process.env["CARSYSTEM_SUPABASE_SERVICE_ROLE_KEY"];
    if (!key)
      throw new Error(
        "Esta operación heredada requiere configuración de servidor en el nuevo Supabase. Usa el flujo autenticado de cotizaciones.",
      );
    instance ??= createClient<Database>(SUPABASE_URL, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    return Reflect.get(instance, property, receiver);
  },
});
