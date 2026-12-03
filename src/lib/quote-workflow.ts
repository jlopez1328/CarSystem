import { z } from "zod";

export const CHANNELS = ["Web", "WhatsApp", "Instagram", "Teléfono", "Mostrador"] as const;
export const LOSS_REASONS = [
  "Precio",
  "Sin existencias",
  "Tiempo de entrega",
  "Incompatibilidad",
  "Otro",
] as const;
export const CONSENT_VERSION = "CDC-prototipo-2026-12-v1";
export const quoteLineSchema = z.object({
  id: z.string().trim().min(1).max(80),
  quantity: z.number().int().min(1).max(99),
});
export const quoteLinesSchema = z
  .array(quoteLineSchema)
  .max(20)
  .refine(
    (lines) => new Set(lines.map((l) => l.id)).size === lines.length,
    "No repitas referencias",
  );
export const quoteRequestSchema = z.object({
  key: z.string().uuid(),
  contactName: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(5).max(160),
  clientType: z.enum(["Particular", "Taller"]),
  channel: z.enum(CHANNELS),
  vehicleBrand: z.string().trim().min(2).max(60),
  vehicleLine: z.string().trim().min(1).max(80),
  vehicleYear: z
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear() + 1),
  need: z.string().trim().min(5).max(1500),
  items: quoteLinesSchema,
  consent: z.literal(true, {
    errorMap: () => ({ message: "Debes autorizar el tratamiento de datos" }),
  }),
  followupConsent: z.boolean(),
});
export const confirmQuoteSchema = z.object({
  id: z.string().uuid(),
  items: quoteLinesSchema.refine((l) => l.length > 0, "Selecciona una referencia"),
  response: z.string().trim().min(5).max(2000),
});
export const closeQuoteSchema = z
  .object({
    id: z.string().uuid(),
    outcome: z.enum(["Ganada", "Perdida"]),
    reason: z.enum(LOSS_REASONS).optional(),
    detail: z.string().trim().max(1000).default(""),
  })
  .superRefine((v, ctx) => {
    if (v.outcome === "Perdida" && !v.reason)
      ctx.addIssue({ code: "custom", path: ["reason"], message: "Indica el motivo de pérdida" });
    if (v.outcome === "Perdida" && v.reason === "Otro" && v.detail.length < 5)
      ctx.addIssue({ code: "custom", path: ["detail"], message: "Explica el motivo" });
  });
export type QuoteRequest = z.infer<typeof quoteRequestSchema>;
export type QuoteLine = z.infer<typeof quoteLineSchema>;
export type QuoteItem = QuoteLine & { name: string; price: number; lineTotal: number };
export type QuoteReceipt = {
  id: string;
  number: number;
  status: "Pendiente" | "Respondida" | "Ganada" | "Perdida";
  created_at: string;
  first_response_at: string | null;
  expires_at: string | null;
  items: QuoteItem[];
  total: number;
  response: string;
  response_type: string | null;
  loss_reason: string | null;
  closed_at: string | null;
};
export type WorkflowQuote = QuoteReceipt & {
  owner_id: string;
  advisor_id: string | null;
  contact_name: string;
  contact: string;
  client_type: string;
  channel: string;
  vehicle_brand: string;
  vehicle_line: string;
  vehicle_year: number;
  need: string;
  requested_items: QuoteLine[];
  ai_draft: string;
  ai_urgency: string;
  ai_state: string;
  consent_at: string;
  consent_version: string;
  followup_consent: boolean;
  loss_detail: string;
};
export type PrototypeProduct = { id: string; name: string; price: number; stock: number };

export function databaseError(message: string) {
  if (/PGRST202|does not exist|schema cache|cdc_quote_/.test(message))
    return "El flujo de cotizaciones aún no está habilitado en la base de datos. Administración debe aplicar la migración documentada.";
  return message;
}
