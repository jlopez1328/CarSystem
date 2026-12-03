import { useState } from "react";
import { Instagram, Facebook, Youtube, Music2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SocialPostPreview, type SocialPost } from "./SocialPostPreview";

const NETS = {
  Instagram: Instagram, Facebook: Facebook, TikTok: Music2, YouTube: Youtube, WhatsApp: MessageCircle,
} as const;
type Net = keyof typeof NETS;

type Post = SocialPost;

const POSTS: Post[] = [
  { day: "Lunes", net: "Instagram", format: "Carrusel", pillar: "Educativo", title: "5 señales de que tus frenos piden cambio", copy: "¿Chirrido al frenar? ¿Vibración en el pedal? Desliza y revisa.", cta: "Cotiza en línea en 5 min", hour: "7:00 a.m." },
  { day: "Lunes", net: "WhatsApp", format: "Estado", pillar: "Promoción", title: "Lunes de filtros −15%", copy: "Filtros de aceite y aire con descuento solo hoy.", cta: "Escríbenos “FILTRO”", hour: "9:00 a.m." },
  { day: "Martes", net: "Instagram", format: "Reel", pillar: "Novedades", title: "Repuestos, referencias y novedades CDC", copy: "Recorrido rápido por los repuestos que llegaron esta semana: referencias, compatibilidades y precios.", cta: "Ver catálogo en línea", hour: "3:00 p.m.", video: "novedades" },
  { day: "Miércoles", net: "Facebook", format: "Post + grupo", pillar: "Comunidad B2B", title: "Club de Talleres Aliados", copy: "Acumula puntos por compras y accede a crédito con Addi/Sistecrédito.", cta: "Inscribe tu taller", hour: "11:00 a.m." },
  { day: "Miércoles", net: "Instagram", format: "Reel", pillar: "Detrás de cámaras", title: "Así despachamos tu pedido en 24 h", copy: "De la bodega etiquetada a tu puerta.", cta: "Compra en el catálogo", hour: "7:00 p.m." },
  { day: "Jueves", net: "YouTube", format: "Short", pillar: "Tutorial", title: "Cambio de aceite paso a paso", copy: "Qué aceite usar según tu vehículo.", cta: "Ver catálogo de lubricantes", hour: "5:00 p.m." },
  { day: "Viernes", net: "Instagram", format: "Historia + encuesta", pillar: "Interacción", title: "¿Qué carro manejas?", copy: "Encuesta para segmentar contenido y promociones.", cta: "Responde y gana cupón", hour: "12:00 m." },
  { day: "Viernes", net: "TikTok", format: "Video", pillar: "Servicio", title: "Grúa 24 h + taller aliado", copy: "Quedarse varado ya no es problema.", cta: "Guarda nuestro WhatsApp", hour: "8:00 p.m." },
  { day: "Sábado", net: "Facebook", format: "Testimonio", pillar: "Prueba social", title: "Taller El Pistón: “cotizo en minutos”", copy: "Historia real de un aliado.", cta: "Únete a la red", hour: "10:00 a.m." },
  { day: "Domingo", net: "Instagram", format: "Post", pillar: "Inspiracional", title: "Ruta segura el fin de semana", copy: "Checklist antes de viajar.", cta: "Descarga la guía", hour: "9:00 a.m." },
];
const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export function Parrilla() {
  const [net, setNet] = useState<Net | "Todas">("Todas");
  const [sel, setSel] = useState<Post | undefined>(POSTS[0]);
  const posts = POSTS.filter((p) => net === "Todas" || p.net === net);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(["Todas", ...Object.keys(NETS)] as (Net | "Todas")[]).map((n) => (
          <Button variant="outline" key={n} aria-pressed={net === n} onClick={() => { setNet(n); setSel(POSTS.find(p => n === "Todas" || p.net === n)); }} className={`px-3 py-1.5 text-sm font-semibold ${net === n ? "bg-accent text-accent-foreground" : "border border-border hover:border-accent"}`}>{n}</Button>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 overflow-x-auto">
          <div className="grid min-w-[760px] grid-cols-7 gap-2">
            {DAYS.map((d) => (
              <div key={d}>
                <p className="mb-2 border-b border-accent/40 pb-1 text-center font-mono text-xs uppercase text-accent">{d}</p>
                <div className="space-y-2">
                  {posts.filter((p) => p.day === d).map((p) => {
                    const I = NETS[p.net];
                    return (
                      <Button variant="outline" key={p.title} aria-label={p.title} aria-pressed={sel?.title === p.title} onClick={() => setSel(p)} className={`lift block h-auto w-full whitespace-normal border bg-metal p-2 text-left text-xs ${sel?.title === p.title ? "border-primary" : "border-border"}`}>
                        <div className="flex items-center justify-between"><I size={14} className="text-primary" /><span className="font-mono text-[10px] text-muted-foreground">{p.hour}</span></div>
                        <p className="mt-1 font-semibold leading-tight">{p.title}</p>
                        <p className="mt-1 text-[10px] text-muted-foreground">{p.format}</p>
                      </Button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        {sel && <SocialPostPreview key={sel.title} post={sel} />}
      </div>
      <div className="mt-6 grid gap-3 text-sm md:grid-cols-4">
        {[["Educativo / tutorial", "40%"], ["Promoción", "20%"], ["Comunidad B2B", "25%"], ["Prueba social", "15%"]].map(([a, b]) => (
          <div key={a} className="border border-border bg-metal p-3"><p className="font-display text-xl text-primary">{b}</p><p className="text-muted-foreground">{a}</p></div>
        ))}
      </div>
    </div>
  );
}
