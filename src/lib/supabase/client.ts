import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { getBackendConfig, SUPABASE_PROJECT_REF } from "./config";

export function createAppClient(token?: string) {
  const { url, key } = getBackendConfig();
  return createClient<Database>(url, key, {
    global: {
      ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        new Headers(init?.headers).forEach((v, k) => headers.set(k, v));
        if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
    auth: {
      persistSession: !token && typeof window !== "undefined",
      autoRefreshToken: !token && typeof window !== "undefined",
      detectSessionInUrl: !token && typeof window !== "undefined",
      storageKey: `sb-${SUPABASE_PROJECT_REF}-auth-token`,
    },
  });
}
let instance: ReturnType<typeof createAppClient> | undefined;
export const supabase = new Proxy({} as ReturnType<typeof createAppClient>, {
  get(_, property, receiver) {
    instance ??= createAppClient();
    return Reflect.get(instance, property, receiver);
  },
});
