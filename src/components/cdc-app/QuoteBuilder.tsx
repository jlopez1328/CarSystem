import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Bot, Calculator, Printer, RotateCcw, Car, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { requestQuote } from '@/lib/cdc-quote.functions';
import { cop } from '@/components/carsystem/catalog-data';

const empty = { contactName: '', contact: '', vehicle: '', need: '' };
const field = 'w-full border border-input bg-background p-3 text-sm';

export function QuoteBuilder() {
  const [form, setForm] = useState(empty);
  const ask = useServerFn(requestQuote);
  const m = useMutation({ mutationFn: ask });
  const q = m.data;
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  if (q) {
    const max = Math.max(1, ...q.items.map(i => i.lineTotal));
    return (
      <div className="space-y-6 print:text-black">
        <div className="relative overflow-hidden border border-accent/40 bg-metal p-6">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0"><p className="font-mono text-xs text-accent">COTIZACIÓN TORQUE IA · N.º COT-{q.number}</p>
              <h1 className="mt-1 text-2xl">{q.contactName}</h1>
              <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><Car size={16} className="shrink-0" />{q.vehicle}</p>
              <p className="text-xs text-muted-foreground">{new Date(q.createdAt).toLocaleString('es-CO')} · {q.contact}</p></div>
            <div className="text-left sm:text-right"><p className="font-mono text-xs text-muted-foreground">TOTAL ESTIMADO</p><p className="font-display text-4xl text-primary">{cop(q.total)}</p><p className="text-xs text-muted-foreground">{q.items.length} referencias · {q.items.reduce((s, i) => s + i.quantity, 0)} unidades</p></div>
          </div>
        </div>
        <div className="flex gap-3 border-l-2 border-accent bg-muted p-4"><Bot className="shrink-0 text-accent" /><p className="text-sm leading-relaxed">{q.summary}</p></div>
        {q.items.length > 0 && <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="overflow-x-auto border border-border"><table className="w-full text-sm"><thead className="bg-secondary text-left font-mono text-xs"><tr><th className="p-3">Repuesto</th><th className="p-3">Cant.</th><th className="p-3">Unitario</th><th className="p-3 text-right">Total</th></tr></thead>
            <tbody>{q.items.map(i => <tr key={i.id} className="border-t border-border align-top"><td className="p-3"><p className="font-semibold">{i.name}</p><p className="text-xs text-muted-foreground">{i.brand} · {i.cat}</p>{i.reason && <p className="mt-1 text-xs text-accent">{i.reason}</p>}<p className={`mt-1 flex items-center gap-1 text-xs ${i.stock >= i.quantity ? 'text-success' : 'text-destructive'}`}>{i.stock >= i.quantity ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}{i.stock >= i.quantity ? `${i.stock} disponibles` : 'Bajo pedido 48 h'}</p></td><td className="p-3">{i.quantity}</td><td className="p-3 whitespace-nowrap">{cop(i.price)}</td><td className="p-3 text-right whitespace-nowrap font-semibold">{cop(i.lineTotal)}</td></tr>)}</tbody>
            <tfoot><tr className="border-t border-accent"><td colSpan={3} className="p-3 font-mono text-xs">TOTAL</td><td className="p-3 text-right font-display text-lg text-primary">{cop(q.total)}</td></tr></tfoot></table></div>
          <div className="border border-border p-4"><p className="font-mono text-xs text-accent">PESO DE CADA REPUESTO EN EL TOTAL</p>
            <div className="mt-4 space-y-3">{q.items.map(i => <div key={i.id}><div className="flex justify-between gap-2 text-xs"><span className="min-w-0 truncate">{i.name}</span><span className="shrink-0">{Math.round(i.lineTotal / Math.max(1, q.total) * 100)}%</span></div><div className="mt-1 h-3 bg-muted"><div className="h-3 bg-linear-to-r from-primary to-accent" style={{ width: `${i.lineTotal / max * 100}%` }} /></div></div>)}</div></div>
        </div>}
        <p className="text-xs text-muted-foreground">{q.note}</p>
        <div className="flex flex-wrap gap-2 print:hidden"><Button onClick={() => window.print()}><Printer />Imprimir / guardar PDF</Button><Button variant="outline" onClick={() => { m.reset(); setForm(empty); }}><RotateCcw />Nueva cotización</Button></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3"><Calculator className="text-accent" /><div><p className="font-mono text-xs text-accent">SIN INICIAR SESIÓN · TORQUE IA</p><h1 className="text-2xl">Cotizador de repuestos</h1></div></div>
      <p className="mt-2 text-sm text-muted-foreground">Cuéntale a Torque tu vehículo y qué necesitas; arma la cotización con el catálogo CDC y la guarda para que un asesor te contacte.</p>
      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); m.mutate({ data: form }); }}>
        <label className="text-sm">Nombre<input required minLength={2} maxLength={120} value={form.contactName} onChange={set('contactName')} className={field} /></label>
        <label className="text-sm">Teléfono o correo<input required minLength={5} maxLength={160} value={form.contact} onChange={set('contact')} className={field} /></label>
        <label className="text-sm sm:col-span-2">Vehículo (marca, modelo y año)<input required minLength={3} maxLength={160} placeholder="Mazda 2 2019" value={form.vehicle} onChange={set('vehicle')} className={field} /></label>
        <label className="text-sm sm:col-span-2">¿Qué necesitas?<textarea required minLength={5} maxLength={1500} rows={4} placeholder="Cambio de pastillas de freno y aceite" value={form.need} onChange={set('need')} className={field} /></label>
        {m.error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{m.error instanceof Error ? m.error.message : 'No se pudo cotizar.'}</p>}
        <Button disabled={m.isPending} className="sm:col-span-2 h-12"><Bot />{m.isPending ? 'Torque está cotizando…' : 'Cotizar con Torque IA'}</Button>
      </form>
    </div>
  );
}
