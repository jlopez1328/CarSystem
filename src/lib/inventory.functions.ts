import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "./supabase/auth-middleware";
export const adjustStockSchema = z.object({
  product: z.string().min(1).max(80),
  quantity: z.number().int().min(0).max(1000000),
  reason: z.string().trim().min(5).max(500),
});
export const getInventory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Acceso denegado");
    const client = context.supabase as unknown as SupabaseClient;
    const [products, inventory, events] = await Promise.all([
      context.supabase.from("products").select("id,name,stock").order("name"),
      client.from("cdc_prototype_inventory").select("product_id,stock"),
      client
        .from("cdc_inventory_events")
        .select("id,product_id,previous_stock,new_stock,reason,created_at,actor_id")
        .order("id", { ascending: false })
        .limit(100),
    ]);
    if (products.error || inventory.error || events.error)
      throw new Error("No se pudo consultar el inventario");
    return {
      products: (products.data ?? []).map((p) => ({
        ...p,
        prototypeStock: Number(
          inventory.data?.find((i) => i["product_id"] === p.id)?.["stock"] ?? 0,
        ),
      })),
      events: (events.data ?? []) as {
        id: number;
        product_id: string;
        previous_stock: number;
        new_stock: number;
        reason: string;
        created_at: string;
        actor_id: string | null;
      }[],
    };
  });
export const adjustPrototypeStock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(adjustStockSchema)
  .handler(async ({ data, context }) => {
    const r = await (context.supabase as unknown as SupabaseClient).rpc(
      "cdc_adjust_prototype_stock",
      { product: data.product, new_quantity: data.quantity, explanation: data.reason },
    );
    if (r.error) throw new Error(r.error.message);
    return Number(r.data);
  });
