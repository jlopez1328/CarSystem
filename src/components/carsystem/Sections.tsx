import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAccess } from "./AccessProvider";
import { KpiCharts } from "./KpiCharts";
import {
  Search, Bot, ShieldCheck, BarChart3, Megaphone, ShoppingCart, Clapperboard, Code2,
  Car, Wrench, MessageCircle, Instagram, Phone, Store, AlertTriangle, CheckCircle2,
  Lock, Cloud, Headset, Truck, Wallet, CreditCard, Send, ArrowRight, Users, Target, Clock, TrendingUp,
} from "lucide-react";
import { Catalogo } from "@/components/carsystem/Catalogo";
import { Parrilla } from "@/components/carsystem/Parrilla";
import garage from "@/assets/wm-garage.jpg";
import engine from "@/assets/wm-engine.jpg";
import carImg from "@/assets/wm-car.jpg";
import posterIntegrada from "@/assets/resumen-poster-integrada.jpeg.asset.json";
import pilaresTecnicos from "@/assets/resumen-pilares-tecnicos.jpeg.asset.json";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, CartesianGrid,
  PieChart, Pie, Cell,
} from "recharts";

export function SectionTitle({ n, title, sub }: { n: string; title: string; sub?: string }) {
  return (
    <div className="mb-10 flex items-end gap-4 border-b border-border pb-4">
      <span className="font-mono text-5xl font-semibold text-primary">{n}</span>
      <div>
        <h2 className="text-chrome text-3xl md:text-4xl">{title}</h2>
        {sub && <p className="mt-1 text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-secondary text-secondary-foreground">
      <img src={garage} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-40" width={1600} height={912} />
      <div className="absolute inset-0 bg-gradient-to-r from-secondary via-secondary/85 to-secondary/30" />
      <div className="absolute inset-0 bg-hero-glow" />
      <div className="relative h-1.5 bg-stripes" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-20 md:grid-cols-[1.4fr_1fr] md:py-28">
        <div>
          <p className="font-mono text-sm uppercase tracking-widest text-accent">Póster académico de solución interdisciplinar</p>
          <h1 className="mt-4 text-5xl leading-[0.95] md:text-7xl">
            <span className="text-chrome">Carsystem</span> <span className="text-primary">Digital</span> <span className="text-chrome">Connect</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg opacity-80">
            ¿Cómo transformar la búsqueda, cotización y compra de repuestos en una experiencia digital integrada, ágil, segura y medible?
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/boceto" className="inline-flex items-center gap-2 bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-[6px_6px_0_0_var(--accent)] transition hover:translate-x-0.5 hover:translate-y-0.5">
              Probar el boceto <ArrowRight size={18} />
            </Link>
            <Link to="/diagnostico" className="inline-flex items-center gap-2 border-2 border-secondary-foreground px-6 py-3 font-semibold hover:bg-secondary-foreground hover:text-secondary">
              Ver diagnóstico
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 self-center">
          {[
            ["< 5 min", "meta de cotización"],
            ["7", "disciplinas integradas"],
            ["1", "flujo único registrado"],
            ["5", "meses de ruta"],
          ].map(([v, l]) => (
            <div key={l} className="floaty border border-accent/30 bg-secondary/60 p-5 backdrop-blur" style={{ animationDelay: `${(["< 5 min","7","1","5"].indexOf(v ?? ""))*0.6}s` }}>
              <p className="font-display text-3xl text-accent">{v}</p>
              <p className="mt-1 text-sm opacity-70">{l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const JOURNEY = [
  { icon: MessageCircle, t: "Contacto inicial", d: "WhatsApp, Instagram, teléfono o mostrador.", pain: "Canales sin responsable asignado." },
  { icon: Search, t: "Consulta del repuesto", d: "Descripción informal, foto de la pieza o VIN.", pain: "Cliente sin guía para identificar la pieza." },
  { icon: Store, t: "Verificación stock/precio", d: "Asesor busca en cuadernos, nubes personales, hojas.", pain: "Información dispersa e insegura." },
  { icon: Clock, t: "Respuesta de cotización", d: "Valor y tiempo de entrega.", pain: "Latencia de horas en picos." },
  { icon: AlertTriangle, t: "Cierre", d: "Venta o abandono.", pain: "Pérdida sin registro de causa." },
];

export function Problema() {
  const [step, setStep] = useState(0);
  const S = JOURNEY[step] ?? JOURNEY[0];
  if (!S) return null;
  return (
    <section id="problema" className="relative overflow-hidden mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
      <img src={engine} alt="" aria-hidden loading="lazy" className="watermark" width={1600} height={912} />
      <div className="relative">
      <SectionTitle n="01" title="Problema y diagnóstico" sub="Qué ocurre en Carsystem y qué evidencias lo demuestran." />

      <div className="grid gap-6 md:grid-cols-2">
        {[
          { icon: Car, t: "Cliente final / propietario", d: "Busca rapidez, certeza en la compatibilidad y claridad en el precio para no quedarse sin transporte." },
          { icon: Wrench, t: "Talleres y mecánicos aliados", d: "Requieren volumen, agilidad en la cotización, disponibilidad garantizada y trazabilidad." },
        ].map((c) => (
          <div key={c.t} className="border border-border bg-metal lift p-6 shadow-block">
            <c.icon className="text-primary" />
            <h3 className="mt-3 text-xl">{c.t}</h3>
            <p className="mt-2 text-muted-foreground">{c.d}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-16 text-2xl">Recorrido actual del usuario <span className="font-mono text-sm text-muted-foreground">(clic en cada paso)</span></h3>
      <div className="mt-6 grid grid-cols-5 gap-2">
        {JOURNEY.map((j, i) => (
          <button key={j.t} onClick={() => setStep(i)}
            className={`flex flex-col items-center gap-2 border-2 p-3 text-center text-xs font-semibold transition md:text-sm ${i === step ? "border-primary bg-primary text-primary-foreground" : "border-secondary bg-metal hover:bg-muted"}`}>
            <j.icon size={22} />
            <span className="hidden md:block">{j.t}</span>
            <span className="font-mono md:hidden">{i + 1}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-4 border border-border bg-metal lift p-6 md:grid-cols-2">
        <div><p className="font-mono text-xs uppercase text-muted-foreground">Qué pasa</p><p className="mt-1 text-lg font-semibold">{S.t}: {S.d}</p></div>
        <div className="border-l-4 border-destructive pl-4"><p className="font-mono text-xs uppercase text-destructive">Fricción</p><p className="mt-1 text-lg">{S.pain}</p></div>
      </div>

      <div className="mt-16 bg-secondary p-8 text-secondary-foreground">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Problema prioritario</p>
        <p className="mt-3 text-xl leading-relaxed md:text-2xl">
          Ruptura en la experiencia de búsqueda y cotización de repuestos, ocasionada por la <span className="text-primary">fragmentación de canales</span> y el uso de <span className="text-primary">registros manuales o descentralizados</span>, que genera demoras, pérdida de ventas sin trazabilidad e inseguridad en los datos.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        <div>
          <h3 className="text-lg">Evidencias / fricciones</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {["Falta de trazabilidad y lentitud en cotizaciones", "Inconsistencia entre stock real y lo informado", "Dispersión de canales y fuga de datos", "Experiencia fragmentada: sin guía para identificar la pieza", "Ceguera gerencial: no se sabe cuántas cotizaciones se pierden"].map((x) => (
              <li key={x} className="flex gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-destructive" />{x}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-lg">Causas raíz</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {["Sin estandarización en recepción y registro de inventario", "Sin protocolo formal de atención (SLA de respuesta)", "Uso de cuentas y dispositivos personales"].map((x) => (
              <li key={x} className="flex gap-2"><Target size={16} className="mt-0.5 shrink-0 text-primary" />{x}</li>
            ))}
          </ul>
        </div>
        <div className="border-2 border-dashed border-secondary p-4">
          <h3 className="text-lg">Mejoras no tecnológicas</h3>
          <p className="text-xs text-muted-foreground">Primero procesos y personas, luego software.</p>
          <ul className="mt-3 space-y-2 text-sm">
            {["Fichas de repuestos con nomenclatura única y bodega etiquetada", "Protocolo omnicanal: turnos y matriz de escalamiento mostrador–bodega", "Política de gobernanza: prohibido registrar ventas en cuentas personales"].map((x) => (
              <li key={x} className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" />{x}</li>
            ))}
          </ul>
        </div>
      </div>
      </div>
    </section>
  );
}

const FLOW = [
  { t: "Flujo de ventas", icon: ShoppingCart, steps: [
    ["Atracción y solicitud", "Marketing y contenidos → WhatsApp, redes, web o mostrador; captura de canal, vehículo y necesidad."],
    ["Identificación y asesoría", "Bot orienta y clasifica; asesor confirma compatibilidad, precio y disponibilidad."],
    ["Cotización y compra", "Ticket único → reserva de stock → pago o solicitud de crédito B2B/B2C → preparación y entrega."],
    ["Post-atención", "Seguimiento, encuesta CSAT/NPS y causa de pérdida si no se cierra la venta."],
  ] },
  { t: "Flujo de inventario", icon: Store, steps: [
    ["Admisión", "Recepción del repuesto: proveedor, referencia interna, cantidad y documento de compra."],
    ["Almacenaje", "Validación física, ubicación etiquetada, foto y ficha técnica estandarizada."],
    ["Stock y compatibilidad VIN", "Disponibilidad, costo, precio y aplicación por vehículo; el VIN identifica compatibilidad, no unidades."],
    ["Producción del pedido", "Reserva → alistamiento → validación humana → despacho → descuento de stock y reposición."],
  ] },
  { t: "Flujo transversal", icon: Cloud, steps: [
    ["Procesos y personas", "Protocolo omnicanal, turnos, responsables y escalamiento; sin registros en cuentas personales."],
    ["Integración de las 7 disciplinas", "Marketing y comunidades + contenidos atraen; e-commerce + Full Stack conectan compra e inventario."],
    ["Datos e IA", "IA clasifica y enruta; ticket, canal, stock y tiempos alimentan analítica. Un asesor valida cada compatibilidad."],
    ["Seguridad y mejora continua", "Cloud y ciberseguridad protegen acceso por roles; respaldo, cifrado y minimización de datos. Analítica revisa KPI."],
  ] },
];
export function Propuesta() {
  const [selected, setSelected] = useState(0);
  const flow = FLOW[selected] ?? FLOW[0];
  if (!flow) return null;
  return <section className="relative overflow-hidden bg-muted py-20"><img src={carImg} alt="" aria-hidden className="watermark" width={1600} height={912} /><div className="relative mx-auto max-w-6xl px-4"><SectionTitle n="02" title="Propuesta integrada" sub="Tres flujos conectados en Carsystem Digital Connect: ventas, inventario y operación transversal." /><div className="mb-8 flex flex-wrap gap-3">{FLOW.map((f,i) => <Button key={f.t} variant={selected === i ? 'default' : 'outline'} onClick={() => setSelected(i)}><f.icon />{f.t}</Button>)}</div><h3 className="mb-6 text-2xl">{flow.t}</h3><ol className="grid gap-4 md:grid-cols-2">{flow.steps.map(([title,detail],i) => <li key={title} className="border-l-4 border-accent bg-metal p-5"><p className="font-mono text-sm text-accent">{String(i+1).padStart(2,'0')}</p><h4 className="mt-2 font-semibold">{title}</h4><p className="mt-2 text-sm text-muted-foreground">{detail}</p></li>)}</ol><h3 className="mt-12 text-2xl">Arquitectura integrada</h3><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[['Canales y contenido','WhatsApp · Instagram · Web · Mostrador'],['Portal cliente y bot','Catálogo · cotización · orientación'],['Panel asesor','Confirmación humana · atención · cierre'],['Inventario y pedido','Stock · reservas · despacho'],['Cloud y seguridad','Accesos reales por roles; MFA y auditoría previstos para el piloto'],['Dashboard y seguimiento','Tiempos de respuesta · conversión · CSAT/NPS']].map(([t,d]) => <div key={t} className="border-t border-border py-4"><h4 className="font-semibold">{t}</h4><p className="mt-2 text-sm text-muted-foreground">{d}</p></div>)}</div><p className="mt-6 text-sm text-muted-foreground">Captura común: solicitud → vehículo → producto → stock → cotización → pago → entrega → encuesta. Las integraciones de canales, pagos e IA se validarán durante el piloto.</p></div></section>;
}

/* ---------------- DEMO ---------------- */

const PARTS = [
  { ref: "PF-2231", name: "Pastillas de freno delanteras", cat: "Frenos", car: "Chevrolet Spark GT 2018", price: 145000, stock: 12 },
  { ref: "FA-118", name: "Filtro de aceite", cat: "Motor", car: "Renault Logan 2016", price: 28000, stock: 40 },
  { ref: "AM-509", name: "Amortiguador trasero", cat: "Suspensión", car: "Mazda 2 2019", price: 320000, stock: 3 },
  { ref: "BT-60A", name: "Batería 60Ah", cat: "Eléctrico", car: "Chevrolet Spark GT 2018", price: 410000, stock: 0 },
  { ref: "CR-77", name: "Correa de distribución", cat: "Motor", car: "Mazda 2 2019", price: 189000, stock: 7 },
  { ref: "DF-332", name: "Disco de freno", cat: "Frenos", car: "Renault Logan 2016", price: 210000, stock: 5 },
];
const PLATES: Record<string, string> = { ABC123: "Chevrolet Spark GT 2018", XYZ789: "Mazda 2 2019", MDE456: "Renault Logan 2016" };
const cop = (n: number) => "$" + n.toLocaleString("es-CO");

export function Demo() {
  const [tab, setTab] = useState<"tienda" | "bot">("tienda");
  const { role } = useAccess();
  const tabs = [
    { id: "tienda", l: "Portal cliente", icon: ShoppingCart },
    { id: "bot", l: "Asistente IA", icon: Bot },
  ] as const;
  return (
    <section id="demo" className="relative overflow-hidden scroll-mt-20 bg-secondary py-20 text-secondary-foreground">
      <img src={garage} alt="" aria-hidden loading="lazy" className="watermark" width={1600} height={912} />
      <div className="relative">
      <div className="mx-auto max-w-6xl px-4">
        <p className="font-mono text-sm uppercase tracking-widest text-accent">Boceto interactivo · datos simulados</p>
        <h2 className="mt-2 text-4xl md:text-5xl">Así se vería CDC</h2>
        <div className="mt-5 flex flex-wrap items-center gap-3"><span className="text-sm text-accent">Cliente · acceso sin registro</span><Button asChild variant="outline"><Link to={role === 'guest' ? '/auth' : '/equipo'}>{role === 'guest' ? 'Acceso asesor / administrador' : 'Abrir mi panel'}</Link></Button></div>
        <div className="mt-8 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 border-2 px-4 py-2 text-sm font-semibold ${tab === t.id ? "border-primary bg-primary text-primary-foreground" : "border-secondary-foreground/30 hover:border-secondary-foreground"}`}>
              <t.icon size={16} /> {t.l}
            </button>
          ))}
        </div>
        <div className="mt-4 min-h-[520px] border-2 border-secondary-foreground/20 bg-background p-4 text-foreground md:p-6">
          {tab === "tienda" && <Tienda />}
          {tab === "bot" && <Chat />}

        </div>
      </div>
      </div>
    </section>
  );
}

function Tienda() {
  const [mode, setMode] = useState<"placa" | "ref" | "cat">("placa");
  const [q, setQ] = useState("ABC123");
  const [cart, setCart] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const vehicle = mode === "placa" ? PLATES[q.toUpperCase().replace(/\s/g, "")] : undefined;
  const res = PARTS.filter((p) =>
    mode === "placa" ? vehicle && p.car === vehicle :
    mode === "ref" ? q && (p.ref.toLowerCase().includes(q.toLowerCase()) || p.name.toLowerCase().includes(q.toLowerCase())) :
    p.cat === q,
  );
  const total = PARTS.filter((p) => cart.includes(p.ref)).reduce((a, p) => a + p.price, 0);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div>
        <div className="flex flex-wrap gap-2">
          {([["placa", "Placa / VIN"], ["ref", "Referencia"], ["cat", "Categoría"]] as const).map(([m, l]) => (
            <button key={m} onClick={() => { setMode(m); setQ(m === "placa" ? "ABC123" : m === "cat" ? "Frenos" : "filtro"); }}
              className={`px-3 py-1 text-sm font-semibold ${mode === m ? "bg-secondary text-secondary-foreground" : "bg-muted"}`}>{l}</button>
          ))}
        </div>
        {mode === "cat" ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {["Frenos", "Motor", "Suspensión", "Eléctrico"].map((c) => (
              <button key={c} onClick={() => setQ(c)} className={`border-2 px-3 py-2 text-sm ${q === c ? "border-primary text-primary" : "border-border"}`}>{c}</button>
            ))}
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-2 border border-border bg-metal lift px-3">
            <Search size={18} className="text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="w-full bg-transparent py-3 font-mono outline-none" placeholder={mode === "placa" ? "Prueba ABC123, XYZ789, MDE456" : "Ej: freno, filtro"} />
          </div>
        )}
        {mode === "placa" && (
          <p className="mt-2 text-sm">{vehicle ? <span className="text-success">✓ Vehículo identificado: <b>{vehicle}</b> — solo se muestran piezas compatibles</span> : <span className="text-muted-foreground">Prueba ABC123, XYZ789 o MDE456</span>}</p>
        )}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {res.map((p) => (
            <div key={p.ref} className="flex flex-col border-2 border-border bg-metal p-4">
              <div className="flex justify-between font-mono text-xs text-muted-foreground"><span>{p.cat}</span></div>
              <p className="mt-1 font-semibold">{p.name}</p>
              <p className="text-xs text-muted-foreground">{p.car}</p>
              <div className="mt-3 flex items-end justify-between">
                <div>
                  <p className="font-display text-lg">{cop(p.price)}</p>
                  <p className={`text-xs font-semibold ${p.stock === 0 ? "text-destructive" : p.stock < 5 ? "text-primary" : "text-success"}`}>
                    {p.stock === 0 ? "Agotado · entrega 48 h" : `${p.stock} en bodega · hoy`}
                  </p>
                </div>
                <button onClick={() => setCart((c) => c.includes(p.ref) ? c : [...c, p.ref])}
                  className="bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-40" disabled={cart.includes(p.ref)}>
                  {cart.includes(p.ref) ? "Agregado" : "Cotizar"}
                </button>
              </div>
            </div>
          ))}
          {res.length === 0 && <p className="text-sm text-muted-foreground">Sin resultados. El asistente IA puede ayudarte →</p>}
        </div>
      </div>
      <aside className="h-fit border border-border bg-metal lift p-4 shadow-block">
        <p className="font-display">Mi cotización</p>
        {cart.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Agrega repuestos para generar una cotización trazable.</p> : (
          <ul className="mt-2 space-y-1 text-sm">
            {PARTS.filter((p) => cart.includes(p.ref)).map((p) => <li key={p.ref} className="flex justify-between"><span>{p.name}</span><span className="font-mono">{cop(p.price)}</span></li>)}
          </ul>
        )}
        <div className="mt-3 flex justify-between border-t-2 border-border pt-2 font-semibold"><span>Total</span><span>{cop(total)}</span></div>
        {sent ? (
          <p className="mt-3 bg-success/15 p-2 text-sm text-success">Cotización <b>#COT-1042</b> registrada. Asesor asignado; respuesta &lt; 5 min. Seguimiento por WhatsApp.</p>
        ) : (
          <button disabled={!cart.length} onClick={() => setSent(true)} className="mt-3 w-full bg-secondary py-2 font-semibold text-secondary-foreground disabled:opacity-40">Solicitar / Pagar en línea</button>
        )}
        <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground"><Lock size={12} /> Pago cifrado · datos protegidos (Ley 1581)</p>
      </aside>
    </div>
  );
}

type Msg = { from: "bot" | "user"; text: string };
function Chat() {
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: "¡Hola! Soy el asistente de Carsystem 🚗. ¿Qué repuesto necesitas? Puedes escribir la placa, el VIN o describir la pieza." }]);
  const [input, setInput] = useState("");
  const reply = (t: string): string => {
    const s = t.toLowerCase();
    const plate = Object.keys(PLATES).find((p) => s.replace(/\s/g, "").includes(p.toLowerCase()));
    if (plate) return `Identifiqué tu vehículo: ${PLATES[plate]}. ¿Qué parte buscas? (frenos, motor, suspensión, eléctrico)`;
    const part = PARTS.find((p) => s.includes(p.cat.toLowerCase()) || p.name.toLowerCase().split(" ").some((w) => w.length > 4 && s.includes(w)));
    if (part) return `Encontré: ${part.name} (${part.ref}) · ${cop(part.price)} · ${part.stock ? part.stock + " en stock" : "agotado, 48 h"}. Te asigno a Laura (asesora de ${part.cat}) para confirmar compatibilidad. Ticket #COT-1043 creado ✅`;
    if (s.includes("foto")) return "Puedes adjuntar la foto de la pieza dañada; la IA sugiere la categoría y un asesor la valida.";
    return "Para ayudarte mejor dime la placa (ej: ABC123) o el tipo de pieza. Si prefieres, te paso con un asesor humano.";
  };
  const send = (t: string) => {
    if (!t.trim()) return;
    setMsgs((m) => [...m, { from: "user", text: t }, { from: "bot", text: reply(t) }]);
    setInput("");
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="flex h-[480px] flex-col border-2 border-secondary">
        <div className="flex items-center gap-2 bg-success px-4 py-2 text-sm font-semibold text-primary-foreground"><MessageCircle size={16} /> Carsystem · WhatsApp Business (simulado)</div>
        <div className="flex-1 space-y-2 overflow-y-auto bg-muted p-4">
          {msgs.map((m, i) => (
            <div key={i} className={`max-w-[80%] p-3 text-sm ${m.from === "bot" ? "bg-metal" : "ml-auto bg-primary text-primary-foreground"}`}>{m.text}</div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 border-t-2 border-secondary p-2">
          {["Placa ABC123", "Necesito pastillas de freno", "Tengo una foto"].map((s) => (
            <button key={s} onClick={() => send(s)} className="border border-border px-2 py-1 text-xs hover:bg-muted">{s}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex border-t-2 border-secondary">
          <input value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 bg-metal px-3 py-3 text-sm outline-none" placeholder="Escribe un mensaje…" />
          <button className="bg-secondary px-4 text-secondary-foreground"><Send size={16} /></button>
        </form>
      </div>
      <div className="space-y-3 text-sm">
        <p className="font-display text-lg">Cómo funciona el triage</p>
        {["Recibe el mensaje en cualquier canal", "Extrae vehículo (placa/VIN) y tipo de pieza", "Consulta inventario vía API", "Crea ticket y asigna asesor disponible", "Registra causa si no hay cierre"].map((x, i) => (
          <div key={x} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center bg-primary font-mono text-xs text-primary-foreground">{i + 1}</span>{x}</div>
        ))}
        <p className="border-l-4 border-accent pl-3 text-xs text-muted-foreground">La IA no reemplaza al asesor: filtra y enruta. La validación final de compatibilidad es humana.</p>
      </div>
    </div>
  );
}

const TICKETS = [
  { id: "COT-1043", c: "Taller El Pistón", ch: "WhatsApp", part: "Pastillas de freno", t: "2 min", st: "Nueva" },
  { id: "COT-1042", c: "Juliana R.", ch: "Web", part: "Filtro de aceite", t: "4 min", st: "Cotizada" },
  { id: "COT-1041", c: "Taller Motorex", ch: "Instagram", part: "Amortiguador", t: "18 min", st: "Vendida" },
  { id: "COT-1040", c: "Carlos M.", ch: "Mostrador", part: "Batería 60Ah", t: "6 min", st: "Perdida · sin stock" },
  { id: "COT-1039", c: "Taller Ruedas", ch: "Teléfono", part: "Correa distribución", t: "3 min", st: "Vendida" },
];
export function AdvisorPanel() {
  const [rows, setRows] = useState(TICKETS);

  const advance = (id: string) => setRows((r) => r.map((x) => x.id === id ? { ...x, st: x.st === "Nueva" ? "Cotizada" : x.st === "Cotizada" ? "Vendida" : x.st } : x));
  const color = (s: string) => s.startsWith("Vend") ? "bg-success/15 text-success" : s.startsWith("Perd") ? "bg-destructive/15 text-destructive" : s === "Nueva" ? "bg-accent text-accent-foreground" : "bg-muted";
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-lg">Bandeja unificada de cotizaciones</p>
        <p className="text-sm text-accent">Atención y seguimiento · datos de ejemplo</p>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead><tr className="border-b-2 border-secondary text-left font-mono text-xs uppercase">
            <th className="py-2">Ticket</th><th>Cliente</th><th>Canal</th><th>Repuesto</th><th>T. resp.</th><th>Estado</th><th></th>
          </tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border">
                <td className="py-2 font-mono">{r.id}</td>
                <td>{r.c}</td>
                <td>{r.ch}</td><td>{r.part}</td><td className="font-mono">{r.t}</td>
                <td><span className={`px-2 py-0.5 text-xs font-semibold ${color(r.st)}`}>{r.st}</span></td>
                <td>{(r.st === "Nueva" || r.st === "Cotizada") && <button onClick={() => advance(r.id)} className="text-xs font-semibold text-primary underline">Avanzar</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Las cotizaciones de esta bandeja son simuladas. El acceso requiere rol asesor o administrador; la gestión persistente de productos es exclusiva del administrador.</p>
    </div>
  );
}

const weekly = [
  { d: "Sem 1", min: 180, conv: 22 }, { d: "Sem 2", min: 95, conv: 28 }, { d: "Sem 3", min: 40, conv: 34 },
  { d: "Sem 4", min: 12, conv: 39 }, { d: "Sem 5", min: 6, conv: 43 }, { d: "Sem 6", min: 4, conv: 47 },
];
const channels = [{ n: "WhatsApp", v: 46 }, { n: "Web", v: 24 }, { n: "Instagram", v: 16 }, { n: "Mostrador", v: 14 }];
const lost = [{ n: "Sin stock", v: 38 }, { n: "Precio", v: 27 }, { n: "Demora", v: 21 }, { n: "Incompatible", v: 14 }];
const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
export function Dash() {
  return (
    <div className="space-y-6">
      <KpiCharts dashboard />
      <div className="grid gap-3 sm:grid-cols-4">
        {[["Tiempo medio", "4 min", Clock], ["Conversión", "47%", TrendingUp], ["Cotizaciones abiertas", "23", Target], ["NPS", "+52", Users]].map(([l, v, I]) => {
          const Icon = I as typeof Clock;
          return (
            <div key={l as string} className="border border-border bg-metal lift p-4">
              <Icon size={18} className="text-primary" />
              <p className="mt-2 font-display text-2xl">{v as string}</p>
              <p className="text-xs text-muted-foreground">{l as string}</p>
            </div>
          );
        })}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border-2 border-border bg-metal p-4">
          <p className="text-sm font-semibold">Tiempo de respuesta (min) vs conversión (%)</p>
          <div className="h-56"><ResponsiveContainer><LineChart data={weekly}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="d" fontSize={11} /><YAxis yAxisId="minutes" fontSize={11} /><YAxis yAxisId="conversion" orientation="right" domain={[0,100]} fontSize={11} /><Tooltip /><Line yAxisId="minutes" dataKey="min" stroke="var(--chart-1)" strokeWidth={3} /><Line yAxisId="conversion" dataKey="conv" stroke="var(--chart-2)" strokeWidth={3} /></LineChart></ResponsiveContainer></div>
        </div>
        <div className="border-2 border-border bg-metal p-4">
          <p className="text-sm font-semibold">Causas de pérdida (antes invisibles)</p>
          <div className="h-56"><ResponsiveContainer><BarChart data={lost}><XAxis dataKey="n" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Bar dataKey="v" fill="var(--chart-1)" /></BarChart></ResponsiveContainer></div>
        </div>
        <div className="border-2 border-border bg-metal p-4 lg:col-span-2">
          <p className="text-sm font-semibold">Solicitudes por canal</p>
          <div className="flex flex-wrap items-center gap-6">
            <div className="h-48 w-48"><ResponsiveContainer><PieChart><Pie data={channels} dataKey="v" nameKey="n" innerRadius={45} outerRadius={80}>{channels.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
            <ul className="space-y-1 text-sm">{channels.map((c, i) => <li key={c.n} className="flex items-center gap-2"><span className="h-3 w-3" style={{ background: COLORS[i] }} />{c.n}: {c.v}%</li>)}</ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- APORTES ---------------- */
const DISC = [
  { icon: Megaphone, t: "Marketing digital y comunidades", d: "Captación omnicanal B2B/B2C, SEO/SEM local en Medellín, programa de fidelización de talleres aliados y canalización de Instagram/Google al punto único.", acts: ["Perfil Google Business optimizado", "Club de talleres con puntos", "Link-in-bio al buscador"] },
  { icon: ShoppingCart, t: "E-commerce e innovación", d: "Catálogo digital estructurado, cotización transparente, checkout ágil y pasarelas de pago; autogestión y seguimiento en línea.", acts: ["Catálogo con nomenclatura única", "Precios B2B diferenciados", "Pagos PSE / tarjeta / Nequi"] },
  { icon: Clapperboard, t: "Producción de contenidos", d: "Fichas técnicas ilustradas, guías interactivas de identificación de piezas y videos cortos para reducir errores de solicitud.", acts: ["“¿Dónde está mi VIN?”", "Reels de mantenimiento", "Fichas con fotos estándar"] },
  { icon: Bot, t: "IA y automatización", d: "Chatbot de triage que interpreta consultas (texto, foto, VIN) y enruta al asesor disponible; recordatorios y seguimientos automáticos.", acts: ["Clasificación de solicitudes", "Asignación por turno", "Seguimiento post-venta"] },
  { icon: Code2, t: "Desarrollo web Full Stack", d: "PWA modular en JavaScript, API de inventario, bandeja de cotizaciones y panel administrativo.", acts: ["Front PWA responsive", "API REST de stock", "Módulo de tickets"] },
  { icon: Cloud, t: "Cloud y ciberseguridad", d: "Migración de nubes personales a dominio corporativo, MFA, RBAC, cifrado en tránsito/reposo, respaldos y segmentación de red bodega/mostrador.", acts: ["MFA obligatorio", "Backups automáticos", "Cumplimiento Ley 1581"] },
  { icon: BarChart3, t: "Análisis y visualización de datos", d: "Dashboard gerencial con conversión, tiempo de respuesta, rotación de repuestos, causas de pérdida y valor de vida del cliente.", acts: ["Modelo de datos unificado", "KPIs en tiempo real", "Alertas de stock"] },
];
export function Aportes() {
  const [sel, setSel] = useState(0);
  const D = DISC[sel] ?? DISC[0];
  if (!D) return null;
  return (
    <section id="aportes" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
      <SectionTitle n="03" title="Aportes disciplinares" sub="No son siete propuestas: cada área alimenta el mismo flujo." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="flex flex-col gap-1">
          {DISC.map((d, i) => (
            <button key={d.t} onClick={() => setSel(i)} className={`flex items-center gap-3 border-2 px-3 py-3 text-left text-sm font-semibold transition ${i === sel ? "border-secondary bg-secondary text-secondary-foreground" : "border-transparent hover:border-border"}`}>
              <d.icon size={18} className={i === sel ? "text-primary" : ""} /> {d.t}
            </button>
          ))}
        </div>
        <div className="border border-border bg-metal lift p-8 shadow-block">
          <D.icon size={36} className="text-primary" />
          <h3 className="mt-4 text-2xl">{D.t}</h3>
          <p className="mt-3 text-lg text-muted-foreground">{D.d}</p>
          <div className="mt-6 flex flex-wrap gap-2">{D.acts.map((a) => <span key={a} className="bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">{a}</span>)}</div>
          <p className="mt-6 font-mono text-xs text-muted-foreground">Conexión → {sel < 3 ? "atrae y orienta al cliente hacia el portal" : sel < 5 ? "ejecuta la búsqueda, cotización y compra" : "protege la operación y convierte datos en decisiones"}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------------- PLAN ---------------- */
const PHASES = [
  { f: "Fase 1", m: "Mes 1", t: "Diagnóstico y diseño", d: "Estandarizar fichas y protocolo de atención, modelado de datos, arquitectura cloud, UX/UI.", r: "Datos · Cloud · Contenidos", w: [1] },
  { f: "Fase 2", m: "Meses 2–3", t: "Desarrollo e integración", d: "Portal Full Stack, motor de cotizaciones, catálogo e integración del chatbot IA.", r: "Full Stack · E-commerce · IA", w: [2, 3] },
  { f: "Fase 3", m: "Mes 4", t: "Ciberseguridad y piloto", d: "Pruebas de estrés, auditoría de seguridad, piloto con grupo focal de talleres.", r: "Cloud · Full Stack · Marketing", w: [4] },
  { f: "Fase 4", m: "Mes 5+", t: "Lanzamiento y medición", d: "Salida a producción, campañas omnicanal y mejora continua con dashboards.", r: "Marketing · Datos · Contenidos", w: [5, 6] },
];
export function Plan() {
  return (
    <section id="plan" className="relative overflow-hidden scroll-mt-20 bg-muted py-20">
      <img src={engine} alt="" aria-hidden loading="lazy" className="watermark" width={1600} height={912} />
      <div className="relative">
      <div className="mx-auto max-w-6xl px-4">
        <SectionTitle n="04" title="Plan de implementación" sub="Pasos, recursos, responsables y prioridades." />
        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-[220px_repeat(6,1fr)] font-mono text-xs">
              <div />{[1, 2, 3, 4, 5, 6].map((m) => <div key={m} className="border-l border-border p-2 text-center">M{m}</div>)}
            </div>
            {PHASES.map((p) => (
              <div key={p.f} className="grid grid-cols-[220px_repeat(6,1fr)] items-center border-t border-border">
                <div className="py-3 pr-2"><p className="font-mono text-xs text-primary">{p.f}</p><p className="font-semibold">{p.t}</p></div>
                {[1, 2, 3, 4, 5, 6].map((m) => (
                  <div key={m} className="h-full border-l border-border p-1">
                    {p.w.includes(m) && <div className="h-8 bg-primary" />}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-4">
          {PHASES.map((p) => (
            <div key={p.f} className="border border-border bg-metal lift p-4">
              <p className="font-mono text-xs text-muted-foreground">{p.m}</p>
              <p className="font-display">{p.t}</p>
              <p className="mt-2 text-sm">{p.d}</p>
              <p className="mt-3 text-xs"><b>Responsables:</b> {p.r}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="border border-border bg-metal lift p-6">
            <h3 className="text-xl">Recursos</h3>
            <ul className="mt-3 space-y-1 text-sm">
              <li>— Servidores cloud (AWS / Azure / GCP)</li>
              <li>— API de comunicación omnicanal (WhatsApp Business)</li>
              <li>— Base de datos relacional / NoSQL</li>
              <li>— Herramientas BI (Power BI / Looker)</li>
              <li>— Equipo: asesores capacitados, bodeguero, líder de proyecto</li>
            </ul>
          </div>
          <div className="bg-secondary p-6 text-secondary-foreground">
            <h3 className="text-xl">Prioridades</h3>
            <ol className="mt-3 space-y-3">
              {["E-commerce + Full Stack", "Cloud y ciberseguridad", "IA y analítica de datos"].map((x, i) => (
                <li key={x} className="flex items-center gap-3"><span className="font-display text-3xl text-primary">{i + 1}</span>{x}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}

/* ---------------- IMPACTO ---------------- */
const RISKS = [
  { r: "Resistencia al cambio en talleres", m: "Interfaz simple vía WhatsApp/web, capacitaciones e incentivos.", p: 70 },
  { r: "Descalce de inventarios", m: "Sincronización programada de baja latencia + verificación manual contingente.", p: 55 },
  { r: "Vulnerabilidades de ciberseguridad", m: "RBAC, cifrado en tránsito/reposo y respaldos automáticos.", p: 40 },
];
export function Impacto() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="impacto" className="relative overflow-hidden mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
      <img src={garage} alt="" aria-hidden loading="lazy" className="watermark" width={1600} height={912} />
      <div className="relative">
      <SectionTitle n="07" title="Impacto esperado" sub="Indicadores gráficos, medición post-atención y riesgos a considerar." />
      <KpiCharts />
      <div className="mt-8 grid gap-4 md:grid-cols-3 text-sm">
        <div className="bg-muted p-4"><b>Cliente:</b> certeza de compatibilidad, precio claro y respuesta inmediata.</div>
        <div className="bg-muted p-4"><b>Talleres:</b> disponibilidad garantizada, trazabilidad y precios por volumen.</div>
        <div className="bg-muted p-4"><b>Carsystem:</b> ventas medibles, datos seguros y decisiones basadas en evidencia.</div>
      </div>
      <h3 className="mt-14 text-2xl">Riesgos y mitigación</h3>
      <div className="mt-4 space-y-2">
        {RISKS.map((x, i) => (
          <div key={x.r} className="border border-border bg-metal lift">
            <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 p-4 text-left font-semibold">
              <span className="flex items-center gap-2"><AlertTriangle size={18} className="text-primary" />{x.r}</span>
              <span className="font-mono text-xs text-muted-foreground">probabilidad {x.p}%</span>
            </button>
            {open === i && (
              <div className="border-t-2 border-border p-4">
                <div className="h-2 bg-muted"><div className="h-2 bg-primary" style={{ width: `${x.p}%` }} /></div>
                <p className="mt-3 text-sm"><b>Mitigación:</b> {x.m}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-14 bg-stripes p-1">
        <div className="bg-secondary p-8 text-secondary-foreground">
          <h3 className="text-2xl">Próximos pasos</h3>
          <p className="mt-2 opacity-80">Validar el boceto con 5 talleres aliados, aprobar la política de gobernanza de datos y arrancar la Fase 1 con la estandarización del catálogo.</p>
        </div>
      </div>
      </div>
    </section>
  );
}

/* ---------------- PROPUESTA DE VALOR ---------------- */
const VALUE = [
  { icon: Headset, t: "Asesorías personalizadas", d: "Acompañamiento experto para casos especiales: piezas difíciles, vehículos importados o diagnósticos complejos.", tag: "B2B · B2C" },
  { icon: Truck, t: "Alianza talleres + grúas 24 h", d: "Red aliada de talleres y servicio de grúa disponible a toda hora para que nadie se quede varado.", tag: "B2C" },
  { icon: Wallet, t: "Área de cartera para talleres", d: "Gestión de cupos y créditos para talleres aliados, con seguimiento de pagos y condiciones por volumen.", tag: "B2B" },
  { icon: CreditCard, t: "Modalidades de crédito", d: "Addi y Sistecrédito para talleres (B2B) y crédito directo con Carsystem para clientes particulares (B2C).", tag: "B2B · B2C" },
];
export function Valor() {
  const [seg, setSeg] = useState<"Todos" | "B2B" | "B2C">("Todos");
  const list = VALUE.filter((v) => seg === "Todos" || v.tag.includes(seg));
  return (
    <section id="valor" className="relative overflow-hidden mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
      <img src={carImg} alt="" aria-hidden loading="lazy" className="watermark" width={1600} height={912} />
      <div className="relative">
      <SectionTitle n="+" title="Propuesta de valor al cliente" sub="Más que vender repuestos: respaldo, movilidad y financiación." />
      <div className="mb-6 flex gap-2">
        {(["Todos", "B2B", "B2C"] as const).map((x) => (
          <button key={x} onClick={() => setSeg(x)} className={`px-4 py-1.5 text-sm font-semibold ${seg === x ? "bg-secondary text-secondary-foreground" : "bg-muted"}`}>
            {x === "B2B" ? "Talleres (B2B)" : x === "B2C" ? "Particulares (B2C)" : "Todos"}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((v) => (
          <div key={v.t} className="border border-border bg-metal lift p-6 shadow-block">
            <div className="flex items-start justify-between">
              <v.icon size={30} className="text-primary" />
              <span className="bg-accent px-2 py-0.5 font-mono text-xs text-accent-foreground">{v.tag}</span>
            </div>
            <h3 className="mt-4 text-xl">{v.t}</h3>
            <p className="mt-2 text-muted-foreground">{v.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-3 text-sm md:grid-cols-3">
        {[["Addi", "B2B"], ["Sistecrédito", "B2B"], ["Crédito directo Carsystem", "B2C"]].map(([n, t]) => (
          <div key={n} className="flex items-center justify-between border-2 border-dashed border-secondary p-4">
            <span className="font-semibold">{n}</span><span className="font-mono text-xs text-primary">{t}</span>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
}

export function CatalogoSection() {
  return (
    <section id="catalogo" className="relative scroll-mt-20 overflow-hidden bg-muted py-20">
      <img src={engine} alt="" aria-hidden loading="lazy" className="watermark" width={1600} height={912} />
      <div className="relative mx-auto max-w-6xl px-4">
        <SectionTitle n="$" title="Catálogo y tienda en línea" sub="Escoge repuestos, agrégalos al carrito y paga en línea o a crédito." />
        <Catalogo />
      </div>
    </section>
  );
}

export function ParrillaSection() {
  return (
    <section id="parrilla" className="relative scroll-mt-20 overflow-hidden bg-muted py-20">
      <img src={carImg} alt="" aria-hidden loading="lazy" className="watermark" width={1600} height={912} />
      <div className="relative mx-auto max-w-6xl px-4">
        <SectionTitle n="#" title="Parrilla de contenido para redes" sub="Semana tipo: atraer, educar y llevar el tráfico al catálogo y al asistente IA." />
        <Parrilla />
      </div>
    </section>
  );
}

const POSTERS = [
  {
    src: posterIntegrada.url,
    t: "Solución interdisciplinar integrada",
    d: "Del flujo fragmentado actual (WhatsApp, Instagram y mostrador sin registro) a una solución única que conecta atracción, compra, atención, IA y analítica; los aportes de las 7 disciplinas y la hoja de ruta de 5 meses.",
    w: 1500,
    h: 844,
    span: "lg:col-span-3",
  },
  {
    src: pilaresTecnicos.url,
    t: "Los 4 pilares técnicos",
    d: "Atraer clientes, catálogo y compra, asistencia con IA y analítica de datos, con cotización en menos de 5 minutos y seguridad bajo Ley 1581.",
    w: 1000,
    h: 1600,
    span: "lg:col-span-2",
  },
];

export function Resumen() {
  const [zoom, setZoom] = useState<{ src: string; t: string } | null>(null);
  return (
    <section id="resumen" className="relative scroll-mt-20 overflow-hidden mx-auto max-w-6xl px-4 py-20">
      <img src={carImg} alt="" aria-hidden loading="lazy" className="watermark" width={1600} height={912} />
      <div className="relative">
        <SectionTitle n="00" title="Resumen" sub="La solución completa en una mirada: el póster integrado y los pilares técnicos." />

        <div className="grid items-start gap-6 lg:grid-cols-5">
          {POSTERS.map((p) => (
            <button
              key={p.t}
              type="button"
              onClick={() => setZoom({ src: p.src, t: p.t })}
              className={`lift group flex flex-col border border-border bg-metal p-4 text-left shadow-block ${p.span}`}
            >
              <div className="overflow-hidden border border-border bg-secondary">
                <img
                  src={p.src}
                  alt={p.t}
                  width={p.w}
                  height={p.h}
                  loading="lazy"
                  className="h-auto w-full transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="text-chrome mt-4 text-xl">{p.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.d}</p>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-accent">Clic para ampliar</p>
            </button>
          ))}
        </div>
      </div>

      {zoom && (
        <div
          role="dialog"
          aria-label={zoom.t}
          onClick={() => setZoom(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/95 p-4 backdrop-blur"
        >
          <img src={zoom.src} alt={zoom.t} className="max-h-[88vh] w-auto max-w-full border border-border bg-social-surface object-contain shadow-block" />
          <button
            type="button"
            onClick={() => setZoom(null)}
            className="absolute right-4 top-4 border border-border bg-metal px-4 py-2 text-sm font-semibold hover:text-accent"
          >
            Cerrar
          </button>
        </div>
      )}
    </section>
  );
}
