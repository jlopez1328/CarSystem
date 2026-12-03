import { useEffect, useRef, useState } from "react";
import { Bot, X, Send, Wrench } from "lucide-react";
import { CATALOG, CATS, cop } from "./catalog-data";

type Msg = { from: "bot" | "user"; text: string };

function answer(raw: string): string {
  const s = raw.toLowerCase();
  if (/hola|buen/.test(s) && s.length < 20) return "¡Hola! Soy Torque, el asistente IA de Carsystem 🔧. Pregúntame por un repuesto, tu vehículo, precios, envíos o crédito.";
  if (/grúa|grua|varado/.test(s)) return "Tenemos alianza con grúas y talleres 24 h. Escríbenos tu ubicación y te enviamos asistencia; el repuesto llega directo al taller aliado.";
  if (/crédito|credito|addi|sistecr|cuotas/.test(s)) return "Talleres (B2B): Addi y Sistecrédito, con cupo gestionado por nuestra área de cartera. Particulares (B2C): crédito directo con Carsystem. Lo eliges en el checkout.";
  if (/envío|envio|domicilio|entrega/.test(s)) return "Domicilio en Medellín en 24 h ($12.000), recoger en tienda el mismo día o envío directo a tu taller aliado.";
  if (/asesor|humano|persona/.test(s)) return "Te conecto con un asesor especializado. Ticket #COT-1050 creado; te responderán en menos de 5 minutos.";
  const car = CATALOG.flatMap((p) => p.cars).find((c) => c !== "Universal" && s.includes(c.toLowerCase().split(" ")[1] ?? "~"));
  const cat = CATS.find((c) => s.includes(c.toLowerCase().slice(0, 5)));
  const words = s.split(/\W+/).filter((w) => w.length > 3);
  let hits = CATALOG.filter((p) =>
    (cat ? p.cat === cat : true) &&
    (car ? p.cars.includes(car) || p.cars.includes("Universal") : true) &&
    (cat || car ? true : words.some((w) => (p.name + p.brand).toLowerCase().includes(w))));
  if (!cat && !car && hits.length === CATALOG.length) hits = [];
  if (hits.length) {
    const top = hits.slice(0, 3).map((p) => `• ${p.name} (${p.brand}) — ${cop(p.price)} · ${p.stock ? `${p.stock} disponibles` : "bajo pedido 48 h"}`).join("\n");
    return `${car ? `Para tu ${car} ` : ""}encontré:\n${top}\n\nPuedes agregarlos desde el catálogo o pedirme que te pase con un asesor.`;
  }
  return "No estoy seguro de qué pieza necesitas 🤔. Dime el vehículo (ej: Mazda 2) y el tipo de repuesto (frenos, motor, filtros…), o envía la foto de la pieza y un asesor la valida.";
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: "¡Hola! Soy Torque 🔧, el asistente IA de Carsystem. ¿Qué repuesto buscas hoy?" }]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  const send = (t: string) => {
    if (!t.trim() || typing) return;
    setMsgs((m) => [...m, { from: "user", text: t }]);
    setInput("");
    setTyping(true);
    setTimeout(() => { setMsgs((m) => [...m, { from: "bot", text: answer(t) }]); setTyping(false); }, 700);
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[540px] w-[min(380px,calc(100vw-2rem))] flex-col border border-accent/40 bg-background shadow-block">
          <div className="flex items-center justify-between bg-secondary px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center bg-primary text-primary-foreground"><Wrench size={18} /></span>
              <div><p className="font-display text-sm">Torque · Asistente IA</p><p className="text-[11px] text-success">● en línea · responde al instante</p></div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Cerrar"><X size={18} /></button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto bg-metal p-3">
            {msgs.map((m, i) => (
              <div key={i} className={`max-w-[85%] whitespace-pre-line p-3 text-sm ${m.from === "bot" ? "border border-border bg-background" : "ml-auto bg-primary text-primary-foreground"}`}>{m.text}</div>
            ))}
            {typing && <div className="w-fit border border-border bg-background px-3 py-2 text-sm text-muted-foreground">Torque está escribiendo…</div>}
            <div ref={end} />
          </div>
          <div className="flex gap-1 overflow-x-auto border-t border-border p-2">
            {["Frenos para Mazda 2", "¿Tienen aceite 5W-30?", "Opciones de crédito", "Necesito grúa"].map((s) => (
              <button key={s} onClick={() => send(s)} className="shrink-0 border border-border px-2 py-1 text-xs hover:border-accent">{s}</button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex border-t border-border">
            <input autoFocus value={input} onChange={(e) => setInput(e.target.value)} placeholder="Pregunta por un producto…" className="flex-1 bg-background px-3 py-3 text-sm outline-none" />
            <button className="bg-primary px-4 text-primary-foreground" aria-label="Enviar"><Send size={16} /></button>
          </form>
        </div>
      )}
      <button onClick={() => setOpen((o) => !o)} className="floaty fixed bottom-5 right-4 z-50 flex items-center gap-2 bg-primary px-4 py-3 font-semibold text-primary-foreground shadow-block" aria-label="Abrir asistente IA">
        <Bot size={20} /> {open ? "Cerrar" : "Pregúntale a Torque"}
      </button>
    </>
  );
}
