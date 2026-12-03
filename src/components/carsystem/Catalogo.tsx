import { useMemo, useState } from "react";
import {
  ShoppingCart, Search, Star, Plus, Minus, X, Disc, Cog, Gauge, BatteryCharging, Filter, Droplet, Lightbulb,
  Lock, CheckCircle2, Truck, CreditCard,
} from "lucide-react";
import { CATALOG, CATS, cop } from "./catalog-data";
import { useSuspenseQuery } from '@tanstack/react-query';
import { catalogQuery } from '@/lib/catalog-query';

const PHOTOS = import.meta.glob("@/assets/products/*.jpg", { eager: true, import: "default" }) as Record<string, string>;
const photo = (id: string) => Object.entries(PHOTOS).find(([k]) => k.endsWith(`/${id}.jpg`))?.[1];

const ICONS: Record<string, typeof Disc> = {
  Frenos: Disc, Motor: Cog, Suspensión: Gauge, Eléctrico: BatteryCharging, Filtros: Filter, Lubricantes: Droplet, Iluminación: Lightbulb,
};

export function Catalogo() {
  const { data: products } = useSuspenseQuery(catalogQuery);
  const [cat, setCat] = useState("Todos");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("rel");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"cart" | "pay" | "done">("cart");
  const [pay, setPay] = useState("Tarjeta / PSE");
  const [ship, setShip] = useState("Domicilio Medellín (24 h)");

  const list = useMemo(() => {
    let l = products.filter((p) => (cat === "Todos" || p.cat === cat) &&
      (p.name + p.brand + p.cars.join(" ") + p.id).toLowerCase().includes(q.toLowerCase()));
    if (sort === "asc") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "desc") l = [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [cat, q, sort, products]);

  const items = Object.entries(cart).flatMap(([id, n]) => { const p = products.find(x => x.id === id); return p && n > 0 ? [{ p, n }] : []; });
  const count = items.reduce((a, i) => a + i.n, 0);
  const subtotal = items.reduce((a, i) => a + i.p.price * i.n, 0);
  const envio = ship.startsWith("Recoger") ? 0 : 12000;
  const add = (id: string, d = 1) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + d) }));

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-[220px] flex-1 items-center gap-2 border border-border bg-metal px-3">
          <Search size={18} className="text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busca por nombre, marca, vehículo o referencia…" className="w-full bg-transparent py-3 outline-none" />
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="border border-border bg-metal px-3 py-3 text-sm">
          <option value="rel">Relevancia</option><option value="asc">Precio: menor a mayor</option><option value="desc">Precio: mayor a menor</option>
        </select>
        <button onClick={() => { setOpen(true); setStep("cart"); }} className="relative inline-flex items-center gap-2 bg-primary px-5 py-3 font-semibold text-primary-foreground">
          <ShoppingCart size={18} /> Carrito
          {count > 0 && <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-accent font-mono text-xs text-accent-foreground">{count}</span>}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {["Todos", ...CATS].map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`px-3 py-1.5 text-sm font-semibold transition ${cat === c ? "bg-accent text-accent-foreground" : "border border-border hover:border-accent"}`}>{c}</button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((p) => {
          const Icon = ICONS[p.cat] ?? Cog;
          return (
            <div key={p.id} className="lift group flex flex-col border border-border bg-metal">
              <div className="relative grid h-44 place-items-center overflow-hidden border-b border-border bg-hero-glow">
                {photo(p.id) ? (
                  <img src={photo(p.id)} alt={p.name} loading="lazy" width={816} height={816} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                ) : (
                  <Icon size={56} className="text-muted-foreground" strokeWidth={1.2} />
                )}
                {p.stock > 0 && p.stock < 4 && <span className="absolute right-2 top-2 bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">¡Últimas {p.stock}!</span>}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs text-muted-foreground">{p.brand} · {p.cat}</p>
                <p className="mt-1 font-semibold leading-tight">{p.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">Compatible: {p.cars.join(", ")}</p>
                <p className="mt-2 flex items-center gap-1 text-xs"><Star size={12} className="fill-accent text-accent" /> {p.rating}</p>
                <div className="mt-auto flex items-end justify-between pt-3">
                  <div>
                    <p className="font-display text-lg">{cop(p.price)}</p>
                    <p className={`text-xs font-semibold ${p.stock ? "text-success" : "text-destructive"}`}>{p.stock ? "Disponible" : "Bajo pedido 48 h"}</p>
                  </div>
                  {cart[p.id] ? (
                    <div className="flex items-center border border-accent">
                      <button onClick={() => add(p.id, -1)} className="p-1.5"><Minus size={14} /></button>
                      <span className="w-6 text-center font-mono text-sm">{cart[p.id]}</span>
                      <button onClick={() => add(p.id)} className="p-1.5"><Plus size={14} /></button>
                    </div>
                  ) : (
                    <button onClick={() => add(p.id)} className="bg-primary p-2 text-primary-foreground" aria-label="Agregar al carrito"><Plus size={18} /></button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {list.length === 0 && <p className="mt-6 text-muted-foreground">No hay productos con ese filtro. Pregúntale al asistente IA (abajo a la derecha).</p>}

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-secondary/70 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="flex h-full w-full max-w-md flex-col border-l border-accent/40 bg-background" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border p-4">
              <p className="font-display text-lg">{step === "cart" ? "Tu carrito" : step === "pay" ? "Checkout" : "¡Pedido confirmado!"}</p>
              <button onClick={() => setOpen(false)}><X /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {step === "cart" && (items.length === 0 ? <p className="text-muted-foreground">Tu carrito está vacío.</p> : (
                <ul className="space-y-3">
                  {items.map(({ p, n }) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 border border-border bg-metal p-3">
                      <div><p className="text-sm font-semibold">{p.name}</p><p className="font-mono text-xs text-muted-foreground">{cop(p.price)} c/u</p></div>
                      <div className="flex items-center border border-border">
                        <button onClick={() => add(p.id, -1)} className="p-1"><Minus size={14} /></button>
                        <span className="w-6 text-center text-sm">{n}</span>
                        <button onClick={() => add(p.id)} className="p-1"><Plus size={14} /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              ))}
              {step === "pay" && (
                <div className="space-y-5 text-sm">
                  <div>
                    <p className="mb-2 flex items-center gap-2 font-semibold"><Truck size={16} /> Entrega</p>
                    {["Domicilio Medellín (24 h)", "Recoger en tienda (hoy)", "Envío a taller aliado"].map((o) => (
                      <label key={o} className="flex items-center gap-2 py-1"><input type="radio" checked={ship === o} onChange={() => setShip(o)} /> {o}</label>
                    ))}
                  </div>
                  <div>
                    <p className="mb-2 flex items-center gap-2 font-semibold"><CreditCard size={16} /> Forma de pago</p>
                    {["Tarjeta / PSE", "Nequi / Daviplata", "Addi (B2B)", "Sistecrédito (B2B)", "Crédito directo Carsystem (B2C)", "Contra entrega"].map((o) => (
                      <label key={o} className="flex items-center gap-2 py-1"><input type="radio" checked={pay === o} onChange={() => setPay(o)} /> {o}</label>
                    ))}
                  </div>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground"><Lock size={12} /> Transacción cifrada (TLS) · Datos tratados según Ley 1581</p>
                </div>
              )}
              {step === "done" && (
                <div className="text-center">
                  <CheckCircle2 size={56} className="mx-auto text-success" />
                  <p className="mt-3 font-display text-xl">Pedido #CS-20931</p>
                  <p className="mt-2 text-sm text-muted-foreground">Pago: {pay} · {ship}. Te enviamos el seguimiento por WhatsApp y correo.</p>
                </div>
              )}
            </div>
            {step !== "done" && (
              <div className="border-t border-border p-4 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span>{cop(subtotal)}</span></div>
                {step === "pay" && <div className="flex justify-between"><span>Envío</span><span>{cop(envio)}</span></div>}
                <div className="mt-1 flex justify-between font-display text-lg"><span>Total</span><span>{cop(subtotal + (step === "pay" ? envio : 0))}</span></div>
                <button disabled={!items.length} onClick={() => { if (step === "cart") setStep("pay"); else { setStep("done"); setCart({}); } }}
                  className="mt-3 w-full bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-40">
                  {step === "cart" ? "Ir a pagar" : "Confirmar compra"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
