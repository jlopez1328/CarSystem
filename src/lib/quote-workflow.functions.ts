import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/lib/supabase/auth-middleware";
import {
  CONSENT_VERSION,
  quoteRequestSchema,
  confirmQuoteSchema,
  closeQuoteSchema,
  databaseError,
} from "./quote-workflow";
import type { QuoteReceipt, WorkflowQuote, PrototypeProduct } from "./quote-workflow";

// Explicit boundary for the new migration; existing generated types remain untouched.
function db(client: unknown) {
  return client as SupabaseClient;
}
function fail(error: { message: string; code?: string } | null) {
  if (error) throw new Error(databaseError(`${error.code ?? ""}: ${error.message}`));
}
export const getQuoteProducts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const result = await db(context.supabase)
      .from("cdc_prototype_inventory")
      .select("stock,products!inner(id,name,price)")
      .order("product_id");
    fail(result.error);
    return (result.data ?? []).map((row) => {
      const p = row["products"] as unknown as { id: string; name: string; price: number };
      return { ...p, price: Number(p.price), stock: Number(row["stock"]) };
    }) as PrototypeProduct[];
  });
export const submitWorkflowQuote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(quoteRequestSchema)
  .handler(async ({ data, context }) => {
    const result = await db(context.supabase).rpc("cdc_quote_submit", {
      payload: { ...data, consentVersion: CONSENT_VERSION },
    });
    fail(result.error);
    return result.data as QuoteReceipt;
  });
export const getMyWorkflowQuotes = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const result = await db(context.supabase).rpc("cdc_quote_mine");
    fail(result.error);
    return (result.data ?? []) as QuoteReceipt[];
  });
export const getWorkflowInbox = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const client = db(context.supabase);
    const roles = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    fail(roles.error);
    if (!roles.data?.some((r) => r.role === "admin" || r.role === "advisor"))
      throw new Error("Acceso denegado");
    const [quotes, advisors, events] = await Promise.all([
      client
        .from("cdc_quote_workflows")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200),
      client.rpc("cdc_quote_advisors"),
      client.from("cdc_quote_events").select("*").order("id", { ascending: false }).limit(500),
    ]);
    fail(quotes.error);
    fail(advisors.error);
    fail(events.error);
    return {
      quotes: (quotes.data ?? []) as WorkflowQuote[],
      advisors: (advisors.data ?? []) as { user_id: string; display_name: string | null }[],
      events: (events.data ?? []) as {
        id: number;
        quote_id: string;
        actor_id: string;
        action: string;
        created_at: string;
      }[],
    };
  });
export const confirmWorkflowQuote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(confirmQuoteSchema)
  .handler(async ({ data, context }) => {
    const result = await db(context.supabase).rpc("cdc_quote_action", {
      quote_id: data.id,
      action: "Confirmar",
      payload: { items: data.items, response: data.response },
    });
    fail(result.error);
    return result.data as QuoteReceipt;
  });
export const closeWorkflowQuote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(closeQuoteSchema)
  .handler(async ({ data, context }) => {
    const result = await db(context.supabase).rpc("cdc_quote_action", {
      quote_id: data.id,
      action: data.outcome,
      payload: { reason: data.reason, detail: data.detail },
    });
    fail(result.error);
    return result.data as QuoteReceipt;
  });
export const assignWorkflowQuote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), advisorId: z.string().uuid().nullable() }))
  .handler(async ({ data, context }) => {
    const result = await db(context.supabase).rpc("cdc_quote_action", {
      quote_id: data.id,
      action: "Asignar",
      payload: { advisorId: data.advisorId },
    });
    fail(result.error);
    return result.data as QuoteReceipt;
  });
export const draftWorkflowQuote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const client = db(context.supabase);
    const selected = await client
      .from("cdc_quote_workflows")
      .select("need,vehicle_brand,vehicle_line,vehicle_year,status")
      .eq("id", data.id)
      .single();
    fail(selected.error);
    if (!selected.data || selected.data["status"] !== "Pendiente")
      throw new Error("Solo se redactan solicitudes pendientes autorizadas");
    const { classifyQuote } = await import("./quote-workflow-ai.server");
    const draft = await classifyQuote(
      selected.data as {
        need: string;
        vehicle_brand: string;
        vehicle_line: string;
        vehicle_year: number;
      },
    );
    const result = await client.rpc("cdc_quote_action", {
      quote_id: data.id,
      action: "Borrador IA",
      payload: draft,
    });
    fail(result.error);
    return draft;
  });

export const getLegacyQuotes = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Acceso denegado");
    const result = await db(context.supabase)
      .from("cdc_quotes")
      .select("id,number,contact_name,vehicle,total,status,created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    fail(result.error);
    return (result.data ?? []) as {
      id: string;
      number: number;
      contact_name: string;
      vehicle: string;
      total: number;
      status: string;
      created_at: string;
    }[];
  });
