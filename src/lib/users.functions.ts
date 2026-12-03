import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "./supabase/auth-middleware";
import { z } from "zod";
import { assertRoleChange } from "./user-management";

export const listUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ page: z.number().int().min(1).max(1000) }))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.functions.invoke("carsystem-admin", {
      body: { action: "list", page: data.page },
    });
    if (result.error)
      throw new Error(
        "No se pudieron consultar los usuarios. Verifica los permisos administrativos.",
      );
    return result.data as {
      selfId: string;
      hasMore: boolean;
      users: { id: string; email: string; name: string; lastSignIn: string | null; role: string }[];
    };
  });
export const changeUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ userId: z.string().uuid(), role: z.enum(["cliente", "advisor", "admin"]) }),
  )
  .handler(async ({ data, context }) => {
    assertRoleChange(context.userId, data.userId, data.role);
    const result = await context.supabase.rpc("cdc_set_user_role", {
      _target: data.userId,
      _role: data.role,
    });
    if (result.error) throw new Error("No se pudieron cambiar los permisos");
    return true;
  });
export const changeUserPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), password: z.string().min(12).max(128) }))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.functions.invoke("carsystem-admin", {
      body: { action: "change_password", userId: data.userId, password: data.password },
    });
    if (result.error)
      throw new Error(
        "No se pudo cambiar la contraseña. Verifica los permisos y usa una contraseña segura.",
      );
    return true;
  });
