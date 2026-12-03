import { Button } from "@/components/ui/button";
import { cop } from "@/components/carsystem/catalog-data";
import type { PrototypeProduct, QuoteLine } from "@/lib/quote-workflow";
export function QuoteLines({
  products,
  lines,
  onChange,
  disabled = false,
}: {
  products: PrototypeProduct[];
  lines: QuoteLine[];
  onChange: (value: QuoteLine[]) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="mb-2 font-semibold">Referencias solicitadas</legend>
      {lines.map((line, i) => (
        <div key={i} className="flex flex-wrap gap-2">
          <select
            aria-label={`Referencia ${i + 1}`}
            required
            className="min-w-0 flex-1 border border-input bg-background p-3"
            value={line.id}
            onChange={(e) =>
              onChange(lines.map((l, n) => (n === i ? { ...l, id: e.target.value } : l)))
            }
          >
            <option value="">Selecciona una referencia</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} · {p.name} · {cop(p.price)} · {p.stock} de prueba
              </option>
            ))}
          </select>
          <input
            aria-label={`Cantidad ${i + 1}`}
            className="w-24 border border-input bg-background p-3"
            type="number"
            min={1}
            max={99}
            required
            value={line.quantity}
            onChange={(e) =>
              onChange(
                lines.map((l, n) => (n === i ? { ...l, quantity: Number(e.target.value) } : l)),
              )
            }
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => onChange(lines.filter((_, n) => n !== i))}
          >
            Quitar
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        disabled={lines.length >= 20}
        onClick={() => onChange([...lines, { id: "", quantity: 1 }])}
      >
        Añadir referencia
      </Button>
      <p className="text-xs text-muted-foreground">
        Si no conoces la referencia, deja la lista vacía y describe tu necesidad. Un asesor la
        revisará.
      </p>
    </fieldset>
  );
}
