import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/components/carsystem/AccessProvider";
import { adjustPrototypeStock, getInventory } from "@/lib/inventory.functions";
export function InventoryManager() {
  const { userId, role } = useAccess();
  const inventory = useQuery({
    queryKey: ["inventory", userId],
    queryFn: () => getInventory(),
    enabled: role === "admin",
  });
  const [search, setSearch] = useState("");
  if (role !== "admin") return <p>Solo administración puede ajustar inventario.</p>;
  return (
    <section className="space-y-4">
      <h2 className="text-xl">Inventario de prueba</h2>
      <p className="text-sm text-muted-foreground">
        Estas existencias se usan para cotizar y cerrar ventas del prototipo. Cada cambio queda
        registrado. El stock del catálogo comercial se conserva separado.
      </p>
      <div className="flex flex-wrap gap-3">
        <input
          aria-label="Buscar inventario"
          placeholder="Referencia o nombre"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-0 flex-1 border border-input bg-background p-3"
        />
        <Button
          variant="outline"
          onClick={() => {
            void inventory.refetch();
          }}
        >
          Actualizar
        </Button>
      </div>
      {inventory.isPending && <p>Cargando inventario…</p>}
      {inventory.error && <p role="alert">{inventory.error.message}</p>}
      {inventory.data?.products
        .filter((p) => `${p.id} ${p.name}`.toLowerCase().includes(search.toLowerCase()))
        .map((p) => (
          <StockRow key={`${p.id}:${p.prototypeStock}`} product={p} />
        ))}
      <h3 className="pt-4 text-lg">Últimos movimientos</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-sm">
          <thead>
            <tr>
              {["Fecha", "Referencia", "Antes", "Después", "Motivo", "Usuario"].map((h) => (
                <th className="p-2 text-left" key={h}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {inventory.data?.events.map((e) => (
              <tr className="border-t border-border" key={e.id}>
                <td className="p-2">{new Date(e.created_at).toLocaleString("es-CO")}</td>
                <td className="p-2">{e.product_id}</td>
                <td className="p-2">{e.previous_stock}</td>
                <td className="p-2">{e.new_stock}</td>
                <td className="p-2">{e.reason}</td>
                <td className="p-2">{e.actor_id?.slice(0, 8) ?? "Inicialización"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function StockRow({
  product: p,
}: {
  product: { id: string; name: string; stock: number; prototypeStock: number };
}) {
  const qc = useQueryClient();
  const [quantity, setQuantity] = useState(p.prototypeStock);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <form
      className="space-y-3 border border-border p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setMessage("");
        try {
          await adjustPrototypeStock({ data: { product: p.id, quantity, reason } });
          setMessage("Inventario actualizado");
          await Promise.all(
            ["inventory", "quote-products"].map((k) => qc.invalidateQueries({ queryKey: [k] })),
          );
        } catch (err) {
          setMessage(err instanceof Error ? err.message : "No se pudo ajustar");
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="flex flex-wrap justify-between gap-2">
        <h3>
          {p.id} · {p.name}
        </h3>
        <p className="text-xs text-muted-foreground">
          Catálogo: {p.stock} · Prototipo: {p.prototypeStock}
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm">
          Nuevo conteo de prueba
          <input
            aria-label={`Conteo ${p.id}`}
            type="number"
            min={0}
            max={1000000}
            required
            value={quantity}
            disabled={busy}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="mt-1 block w-36 border border-input bg-background p-2"
          />
        </label>
        <label className="min-w-0 flex-1 text-sm">
          Motivo del ajuste
          <input
            required
            minLength={5}
            maxLength={500}
            value={reason}
            disabled={busy}
            onChange={(e) => setReason(e.target.value)}
            className="mt-1 w-full border border-input bg-background p-2"
            placeholder="Conteo físico de prueba, reposición…"
          />
        </label>
        <Button disabled={busy}>{busy ? "Guardando…" : "Guardar ajuste"}</Button>
      </div>
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </form>
  );
}
