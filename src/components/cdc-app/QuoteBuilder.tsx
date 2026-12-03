import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/components/carsystem/AccessProvider";
import { cop } from "@/components/carsystem/catalog-data";
import { CHANNELS, CONSENT_VERSION } from "@/lib/quote-workflow";
import type { QuoteLine, QuoteReceipt } from "@/lib/quote-workflow";
import {
  getQuoteProducts,
  getMyWorkflowQuotes,
  submitWorkflowQuote,
} from "@/lib/quote-workflow.functions";
import { QuoteLines } from "./QuoteLines";

const field = "mt-1 w-full border border-input bg-background p-3 text-sm";
export function QuoteBuilder() {
  const { signedIn, loading } = useAccess();
  if (loading) return <p>Verificando acceso…</p>;
  if (!signedIn)
    return (
      <section className="space-y-4">
        <h1 className="text-2xl">Solicitud y cotización</h1>
        <p>Inicia sesión con tu cuenta de prueba para guardar y consultar tus cotizaciones.</p>
        <Button asChild>
          <Link to="/app/acceso">Iniciar sesión</Link>
        </Button>
      </section>
    );
  return <QuoteForm />;
}
function QuoteForm() {
  const { userId } = useAccess();
  const qc = useQueryClient();
  const products = useQuery({ queryKey: ["quote-products"], queryFn: () => getQuoteProducts() });
  const mine = useQuery({
    queryKey: ["my-workflow-quotes", userId],
    queryFn: () => getMyWorkflowQuotes(),
  });
  const [lines, setLines] = useState<QuoteLine[]>([]);
  const key = useRef(crypto.randomUUID());
  const [receipt, setReceipt] = useState<QuoteReceipt | null>(null);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const mutation = useMutation({
    mutationFn: submitWorkflowQuote,
    onSuccess: (q) => {
      setReceipt(q);
      void qc.invalidateQueries({ queryKey: ["my-workflow-quotes"] });
    },
    onError: (e) => setError(e.message),
  });
  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-xs text-accent">PROTOTIPO · SIN COBROS NI RESERVAS</p>
        <h1 className="mt-2 text-2xl">Solicitud y cotización de repuestos</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Las referencias seleccionadas con existencias de prueba reciben precio automático. Las
          demás solicitudes pasan a revisión del asesor.
        </p>
      </header>
      {receipt ? (
        <>
          <QuoteReceiptCard quote={receipt} />
          <Button
            variant="outline"
            onClick={() => {
              key.current = crypto.randomUUID();
              setLines([]);
              setReceipt(null);
              setError("");
              setSubmitted(false);
            }}
          >
            Nueva solicitud
          </Button>
        </>
      ) : (
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (mutation.isPending || submitted) return;
            const f = new FormData(e.currentTarget);
            setError("");
            setSubmitted(true);
            mutation.mutate({
              data: {
                key: key.current,
                contactName: String(f.get("name")),
                contact: String(f.get("contact")),
                clientType: f.get("clientType") as "Particular" | "Taller",
                channel: f.get("channel") as (typeof CHANNELS)[number],
                vehicleBrand: String(f.get("brand")),
                vehicleLine: String(f.get("line")),
                vehicleYear: Number(f.get("year")),
                need: String(f.get("need")),
                items: lines,
                consent: (f.get("consent") === "on") as true,
                followupConsent: f.get("followup") === "on",
              },
            });
          }}
        >
          <fieldset disabled={mutation.isPending || submitted} className="contents">
            <label>
              Nombre de prueba
              <input name="name" required minLength={2} maxLength={120} className={field} />
            </label>
            <label>
              Correo o teléfono del equipo
              <input name="contact" required minLength={5} maxLength={160} className={field} />
            </label>
            <label>
              Tipo de cliente
              <select name="clientType" required defaultValue="" className={field}>
                <option value="" disabled>
                  Selecciona
                </option>
                <option>Particular</option>
                <option>Taller</option>
              </select>
            </label>
            <label>
              Canal de origen
              <select name="channel" required defaultValue="" className={field}>
                <option value="" disabled>
                  Selecciona
                </option>
                {CHANNELS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Marca del vehículo
              <input
                name="brand"
                required
                minLength={2}
                maxLength={60}
                className={field}
                placeholder="Renault"
              />
            </label>
            <label>
              Línea del vehículo
              <input name="line" required maxLength={80} className={field} placeholder="Logan" />
            </label>
            <label>
              Año
              <input
                name="year"
                type="number"
                required
                min={1900}
                max={new Date().getFullYear() + 1}
                className={field}
              />
            </label>
            <label className="sm:col-span-2">
              Necesidad
              <textarea
                name="need"
                required
                minLength={5}
                maxLength={1500}
                className={field}
                rows={3}
              />
            </label>
            <div className="sm:col-span-2">
              <QuoteLines
                products={products.data ?? []}
                lines={lines}
                onChange={setLines}
                disabled={products.isPending || !!products.error}
              />
            </div>
            <div className="space-y-3 text-sm sm:col-span-2">
              <p className="text-xs text-muted-foreground">
                Usa datos ficticios y un correo del equipo. Carsystem trata estos datos para
                gestionar esta solicitud y conservar evidencia de su atención, según Ley 1581.
                Puedes solicitar consulta, corrección o supresión al administrador del equipo
                mediante el mismo canal de atención. Versión: {CONSENT_VERSION}.
              </p>
              <label className="flex gap-2">
                <input name="consent" type="checkbox" required />
                Autorizo el tratamiento de los datos para gestionar mi cotización y registrar esta
                autorización.
              </label>
              <label className="flex gap-2">
                <input name="followup" type="checkbox" />
                Autorizo por separado seguimiento sobre esta cotización (opcional). Puedo pedir la
                baja. Este flujo todavía no envía mensajes automáticos.
              </label>
            </div>
            <Button className="sm:col-span-2" disabled={products.isPending || !!products.error}>
              {mutation.isPending ? "Guardando…" : "Enviar solicitud"}
            </Button>
          </fieldset>
          {error && (
            <div role="alert" className="sm:col-span-2 text-destructive">
              <p>{error}</p>
              <p className="text-sm">
                Puedes reintentar la misma solicitud; no se creará un duplicado.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSubmitted(false);
                }}
              >
                Habilitar reintento
              </Button>
            </div>
          )}
        </form>
      )}
      {products.error && <p role="alert">{products.error.message}</p>}
      <section className="space-y-3 border-t border-border pt-6">
        <div className="flex flex-wrap justify-between gap-2">
          <h2 className="text-xl">Mis cotizaciones</h2>
          <Button
            variant="outline"
            onClick={() => {
              void mine.refetch();
              void products.refetch();
            }}
          >
            Actualizar
          </Button>
        </div>
        {mine.isPending && <p>Cargando…</p>}
        {mine.error && <p role="alert">{mine.error.message}</p>}
        {mine.data?.length === 0 && <p>Aún no tienes solicitudes.</p>}
        {mine.data?.map((q) => (
          <QuoteReceiptCard key={q.id} quote={q} />
        ))}
      </section>
    </div>
  );
}
export function QuoteReceiptCard({ quote: q }: { quote: QuoteReceipt }) {
  return (
    <article className="space-y-3 border border-border bg-metal p-4">
      <div className="flex flex-wrap justify-between gap-2">
        <h3>
          COT-{q.number} · {q.status}
        </h3>
        <span className="text-xs">{new Date(q.created_at).toLocaleString("es-CO")}</span>
      </div>
      <p className="text-sm">{q.response}</p>
      {q.items.length > 0 && (
        <>
          <ul className="space-y-1 text-sm">
            {q.items.map((i) => (
              <li key={i.id}>
                {i.quantity} × {i.name} · {cop(Number(i.price))} = {cop(Number(i.lineTotal))}
              </li>
            ))}
          </ul>
          <strong className="block">Total de prueba: {cop(Number(q.total))}</strong>
        </>
      )}
      {q.expires_at && (
        <p className="text-xs">
          Vigencia hasta {new Date(q.expires_at).toLocaleString("es-CO")} · {q.response_type}
        </p>
      )}
      {q.loss_reason && <p className="text-sm">Motivo: {q.loss_reason}</p>}
      <p className="text-xs text-muted-foreground">
        No es factura ni reserva inventario. El cierre lo confirma un asesor; solo afecta
        existencias de prueba.
      </p>
    </article>
  );
}
