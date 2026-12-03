import { getLegacyQuotes } from "@/lib/quote-workflow.functions";
import { cop } from "@/components/carsystem/catalog-data";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { LOSS_REASONS } from "@/lib/quote-workflow";
import type { QuoteLine, WorkflowQuote } from "@/lib/quote-workflow";
import {
  assignWorkflowQuote,
  closeWorkflowQuote,
  confirmWorkflowQuote,
  draftWorkflowQuote,
  getQuoteProducts,
  getWorkflowInbox,
} from "@/lib/quote-workflow.functions";
import { QuoteLines } from "./QuoteLines";
import { QuoteReceiptCard } from "./QuoteBuilder";
import { useAccess } from "@/components/carsystem/AccessProvider";

export function QuoteInbox({ admin }: { admin: boolean }) {
  const { userId } = useAccess();
  const legacy = useQuery({
    queryKey: ["legacy-quotes", userId],
    queryFn: () => getLegacyQuotes(),
    enabled: admin,
  });
  const inbox = useQuery({ queryKey: ["quote-inbox", userId], queryFn: () => getWorkflowInbox() });
  const [filter, setFilter] = useState("Abiertas");
  const quotes =
    inbox.data?.quotes.filter(
      (q) =>
        filter === "Todas" ||
        (filter === "Abiertas"
          ? ["Pendiente", "Respondida"].includes(q.status)
          : q.status === filter),
    ) ?? [];
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl">Bandeja de cotizaciones</h2>
          <p className="text-sm text-muted-foreground">
            {admin
              ? "Administra solicitudes y asigna responsables."
              : "Solicitudes asignadas a tu cuenta. Administración asigna las nuevas."}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            void inbox.refetch();
          }}
        >
          Actualizar
        </Button>
      </div>
      <label className="block text-sm">
        Estado
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="ml-2 border border-input bg-background p-2"
        >
          {["Abiertas", "Pendiente", "Respondida", "Ganada", "Perdida", "Todas"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      {inbox.isPending && <p>Cargando cotizaciones…</p>}
      {inbox.error && <p role="alert">{inbox.error.message}</p>}
      {!inbox.isPending && !inbox.error && quotes.length === 0 && (
        <p>No hay cotizaciones para este estado.</p>
      )}
      {quotes.map((q) => (
        <QuoteWorkCard
          key={q.id}
          quote={q}
          admin={admin}
          advisors={inbox.data?.advisors ?? []}
          events={inbox.data?.events.filter((e) => e.quote_id === q.id) ?? []}
        />
      ))}
      {admin && (
        <details className="border-t border-border pt-4">
          <summary className="cursor-pointer font-semibold">
            Cotizaciones históricas migradas
          </summary>
          <p className="my-3 text-xs text-muted-foreground">
            Se conservan como consulta. Para continuar una cotización antigua, registra una
            solicitud nueva para confirmar datos, referencias y vigencia.
          </p>
          {legacy.error && <p role="alert">{legacy.error.message}</p>}
          {legacy.data?.map((q) => (
            <article key={q.id} className="border-b border-border py-3 text-sm">
              <strong>
                COT-{q.number} · {q.contact_name}
              </strong>
              <p>
                {q.vehicle} · {cop(Number(q.total))} · {q.status}
              </p>
              <p className="text-xs">{new Date(q.created_at).toLocaleString("es-CO")}</p>
            </article>
          ))}
        </details>
      )}
      <p className="text-xs text-muted-foreground">
        Inventario exclusivo del prototipo, inicializado desde el catálogo ilustrativo. Las 12
        referencias del expediente siguen pendientes de validación.
      </p>
    </section>
  );
}
function QuoteWorkCard({
  quote: q,
  admin,
  advisors,
  events,
}: {
  quote: WorkflowQuote;
  admin: boolean;
  advisors: { user_id: string; display_name: string | null }[];
  events: { id: number; actor_id: string; action: string; created_at: string }[];
}) {
  const qc = useQueryClient();
  const products = useQuery({ queryKey: ["quote-products"], queryFn: () => getQuoteProducts() });
  const [lines, setLines] = useState<QuoteLine[]>(
    q.items.length ? q.items.map((i) => ({ id: i.id, quantity: i.quantity })) : q.requested_items,
  );
  const [response, setResponse] = useState(q.response_type === "Asesor" ? q.response : "");
  const [reason, setReason] = useState<(typeof LOSS_REASONS)[number]>("Precio");
  const [detail, setDetail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const closed = q.status === "Ganada" || q.status === "Perdida";
  async function run(action: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await action();
      setMessage("Cambio guardado");
      await Promise.all(
        ["quote-inbox", "quote-products", "my-workflow-quotes"].map((key) =>
          qc.invalidateQueries({ queryKey: [key] }),
        ),
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "No se pudo guardar");
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="space-y-4 border border-border p-4">
      <QuoteReceiptCard quote={q} />
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <p>
          {q.contact_name} · {q.contact}
        </p>
        <p>
          {q.client_type} · {q.channel}
        </p>
        <p>
          {q.vehicle_brand} {q.vehicle_line} · {q.vehicle_year}
        </p>
        <p>Necesidad: {q.need}</p>
      </div>
      <p className="text-xs text-muted-foreground">
        Tratamiento autorizado: {new Date(q.consent_at).toLocaleString("es-CO")} ·{" "}
        {q.consent_version}. Seguimiento: {q.followup_consent ? "autorizado" : "no autorizado"}.
      </p>
      {admin && !closed && (
        <label className="block text-sm">
          Responsable
          <select
            disabled={busy}
            value={q.advisor_id ?? ""}
            onChange={(e) => {
              void run(() =>
                assignWorkflowQuote({ data: { id: q.id, advisorId: e.target.value || null } }),
              );
            }}
            className="ml-2 max-w-full border border-input bg-background p-2"
          >
            <option value="">Sin asignar</option>
            {advisors.map((a) => (
              <option key={a.user_id} value={a.user_id}>
                {a.display_name || a.user_id.slice(0, 8)}
              </option>
            ))}
          </select>
        </label>
      )}
      {!closed && (
        <>
          {q.status === "Pendiente" && (
            <div className="space-y-2 bg-muted p-3">
              <p className="text-sm">
                Borrador IA · urgencia: {q.ai_urgency} · {q.ai_state}
              </p>
              {q.ai_draft && <p className="text-sm whitespace-pre-wrap">{q.ai_draft}</p>}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    void run(() => draftWorkflowQuote({ data: { id: q.id } }));
                  }}
                >
                  Solicitar borrador IA
                </Button>
                {q.ai_state === "Disponible" && (
                  <Button variant="outline" disabled={busy} onClick={() => setResponse(q.ai_draft)}>
                    Usar texto como borrador
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Revisa el texto antes de confirmar. Si la IA no está disponible, continúa
                manualmente. El precio siempre se obtiene del catálogo.
              </p>
            </div>
          )}
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void run(() => confirmWorkflowQuote({ data: { id: q.id, items: lines, response } }));
            }}
          >
            <QuoteLines
              products={products.data ?? []}
              lines={lines}
              onChange={setLines}
              disabled={busy}
            />
            <label className="block text-sm">
              Respuesta confirmada por el asesor
              <textarea
                required
                minLength={5}
                maxLength={2000}
                value={response}
                disabled={busy}
                onChange={(e) => setResponse(e.target.value)}
                rows={3}
                className="mt-1 w-full border border-input bg-background p-3"
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Confirma compatibilidad y referencias. Se recalculan precios desde el catálogo y
              vigencia de 7 días, sin reservar existencias. Una respuesta nueva queda registrada en
              el historial.
            </p>
            <Button disabled={busy || !lines.length || !products.data}>
              Confirmar y registrar respuesta
            </Button>
          </form>
          <div className="border-t border-border pt-4">
            <p className="mb-2 text-sm">Cierre confirmado por el asesor</p>
            <Button
              disabled={
                busy ||
                q.status !== "Respondida" ||
                !q.expires_at ||
                new Date(q.expires_at).getTime() <= Date.now()
              }
              onClick={() => {
                void run(() =>
                  closeWorkflowQuote({ data: { id: q.id, outcome: "Ganada", detail: "" } }),
                );
              }}
            >
              Cerrar ganada · descontar existencias de prueba
            </Button>
            <form
              className="mt-4 flex flex-wrap gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void run(() =>
                  closeWorkflowQuote({ data: { id: q.id, outcome: "Perdida", reason, detail } }),
                );
              }}
            >
              <select
                aria-label="Motivo de pérdida"
                value={reason}
                disabled={busy}
                onChange={(e) => setReason(e.target.value as typeof reason)}
                className="border border-input bg-background p-2"
              >
                {LOSS_REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
              <input
                aria-label="Detalle del motivo"
                placeholder="Detalle del motivo"
                required={reason === "Otro"}
                minLength={reason === "Otro" ? 5 : undefined}
                maxLength={1000}
                value={detail}
                disabled={busy}
                onChange={(e) => setDetail(e.target.value)}
                className="min-w-0 flex-1 border border-input bg-background p-2"
              />
              <Button variant="outline" disabled={busy}>
                Cerrar perdida
              </Button>
            </form>
          </div>
        </>
      )}
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
      <details>
        <summary className="cursor-pointer text-sm">Historial de cambios</summary>
        <ul className="mt-2 space-y-1 text-xs">
          {events.map((e) => (
            <li key={e.id}>
              {new Date(e.created_at).toLocaleString("es-CO")} · {e.action} · usuario{" "}
              {e.actor_id.slice(0, 8)}
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}
