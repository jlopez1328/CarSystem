import { useState } from "react";
import { Bookmark, CheckCircle2, ChevronLeft, ChevronRight, Heart, MessageCircle, MoreHorizontal, Music2, Play, Send, Share2, ThumbsUp, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import garage from "@/assets/wm-garage.jpg";
import car from "@/assets/wm-car.jpg";
import brakes from "@/assets/products/DF-332.jpg";
import filter from "@/assets/products/FA-118.jpg";
import oil from "@/assets/products/AC-5W30.jpg";
import novedadesVideo from "@/assets/novedades-repuestos-cdc.mp4.asset.json";

export type SocialPost = { day: string; net: "Instagram" | "Facebook" | "TikTok" | "YouTube" | "WhatsApp"; format: string; pillar: string; title: string; copy: string; cta: string; hour: string; video?: string };

const BRAKE_SLIDES = ["5 señales de que tus frenos piden cambio", "1. Chirridos al frenar", "2. Vibración en el pedal", "3. Mayor distancia de frenado", "4. Pedal demasiado blando", "5. Testigo de frenos encendido"];

function BrandAvatar() {
  return <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-display text-[10px] text-primary-foreground">CDC</span>;
}

export function SocialPostPreview({ post }: { post: SocialPost }) {
  const [slide, setSlide] = useState(0);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [vote, setVote] = useState<string>();
  const isStory = post.format.includes("Historia") || post.net === "WhatsApp";
  const isVideo = post.net === "TikTok" || post.net === "YouTube" || post.format === "Reel";
  const isCarousel = post.format === "Carrusel";
  const vertical = isStory || isVideo;
  const image = post.title.includes("frenos") ? brakes : post.net === "WhatsApp" ? filter : post.title.includes("aceite") ? oil : post.pillar === "Comunidad B2B" || post.pillar === "Detrás de cámaras" || post.pillar === "Prueba social" ? garage : car;
  const videoUrl = post.video === "novedades" ? novedadesVideo.url : undefined;
  const likeButton = <Button variant="ghost" size="icon" aria-label={liked ? "Quitar me gusta" : "Me gusta"} aria-pressed={liked} onClick={() => setLiked(!liked)} className={liked ? "text-primary" : ""}><Heart className={liked ? "fill-current" : ""} /></Button>;

  return (
    <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start" aria-label={`Vista previa de ${post.net}`}>
      <div className="mb-3 flex items-center justify-between gap-2 text-xs"><span className="font-mono uppercase text-accent">Vista previa · {post.net}</span><span className="text-muted-foreground">{post.format}</span></div>
      <article className={`social-preview overflow-hidden rounded-md border border-border ${vertical ? "social-preview-dark" : "social-preview-light"}`}>
        {!vertical && <div className="flex items-center gap-2 px-3 py-3"><BrandAvatar /><div className="min-w-0 flex-1"><p className="flex items-center gap-1 text-xs font-bold">{post.net === "Facebook" ? "Carsystem Digital Connect" : "carsystem.co"}<CheckCircle2 size={12} className="text-social-verified" /></p><p className="text-[10px] opacity-60">{post.net === "Facebook" ? `${post.day} · ${post.hour} · 🌐` : "Colombia"}</p></div><MoreHorizontal size={18} /></div>}
        {post.net === "Facebook" && <p className="px-3 pb-3 text-xs leading-relaxed">{post.copy}</p>}
        <div className={`relative isolate overflow-hidden ${vertical ? "aspect-[9/16]" : "aspect-square"}`}>
          {videoUrl ? <video src={videoUrl} className="absolute inset-0 size-full object-cover" autoPlay muted loop playsInline aria-label={post.title} /> : <img src={image} alt={post.title} className="absolute inset-0 size-full object-cover" />}
          <div className="absolute inset-0 bg-social-scrim" />
          {isStory && <div className="absolute inset-x-0 top-0 p-3"><div className="mb-3 flex gap-1">{[0, 1, 2].map(i => <span key={i} className={`h-0.5 flex-1 rounded-full ${i === 0 ? "bg-social-on-media" : "bg-social-on-media/35"}`} />)}</div><div className="flex items-center gap-2 text-social-on-media"><BrandAvatar /><span className="text-xs font-semibold">{post.net === "WhatsApp" ? "Carsystem · Mi estado" : "carsystem.co"}</span><span className="text-[10px] opacity-70">{post.hour}</span></div></div>}
          {isCarousel && <span className="absolute right-3 top-3 rounded-full bg-social-overlay px-2 py-1 text-[10px] text-social-on-media">{slide + 1}/{BRAKE_SLIDES.length}</span>}
          {isVideo && <><div className="absolute inset-x-0 top-0 flex items-center justify-between p-3 text-social-on-media"><span className="text-xs font-bold">{post.net === "YouTube" ? "Shorts" : post.net === "Instagram" ? "Reels" : "Siguiendo · Para ti"}</span><VolumeX size={16} /></div><Play className="absolute left-1/2 top-1/3 size-12 -translate-x-1/2 fill-social-on-media/30 text-social-on-media" /></>}
          <div className={`absolute inset-x-0 text-social-on-media ${vertical ? "bottom-24 px-5 pr-12" : "bottom-8 px-5"}`}>
            <span className="bg-primary px-2 py-1 text-[9px] font-bold uppercase text-primary-foreground">{post.pillar}</span>
            <h3 className="mt-3 text-xl leading-tight">{isCarousel ? BRAKE_SLIDES[slide] : post.title}</h3>
            {!isCarousel && <p className="mt-2 text-xs leading-relaxed">{post.cta} →</p>}
            {post.format.includes("encuesta") && <div className="mt-4 overflow-hidden rounded-md bg-social-surface text-social-ink"><p className="p-2 text-center text-xs font-semibold">Tu próximo viaje es en…</p><div className="flex border-t border-social-line">{["Carro", "Camioneta"].map(option => <Button key={option} variant="ghost" className="h-9 flex-1 rounded-none text-xs" aria-pressed={vote === option} onClick={() => setVote(option)}>{vote === option ? "✓ " : ""}{option}</Button>)}</div></div>}
          </div>
          {isCarousel && <><Button variant="ghost" size="icon" aria-label="Imagen anterior" disabled={slide === 0} onClick={() => setSlide(slide - 1)} className="absolute left-1 top-1/2 size-7 rounded-full bg-social-overlay text-social-on-media"><ChevronLeft /></Button><Button variant="ghost" size="icon" aria-label="Imagen siguiente" disabled={slide === BRAKE_SLIDES.length - 1} onClick={() => setSlide(slide + 1)} className="absolute right-1 top-1/2 size-7 rounded-full bg-social-overlay text-social-on-media"><ChevronRight /></Button></>}
          {isVideo && <><div className="absolute bottom-20 right-1 flex flex-col items-center gap-2 text-social-on-media">{likeButton}<span className="text-[9px]">{liked ? "1.201" : "1.200"}</span><MessageCircle size={22} /><span className="text-[9px]">48</span><Share2 size={22} /><span className="text-[9px]">Compartir</span></div><div className="absolute inset-x-0 bottom-0 p-3 text-social-on-media"><p className="text-xs font-bold">@carsystem.co</p><p className="mt-1 line-clamp-2 text-[11px]">{post.copy}</p><p className="mt-2 flex items-center gap-1 text-[10px]"><Music2 size={12} />Audio original · Carsystem</p><div className="mt-3 h-0.5 bg-social-on-media/40"><div className="h-full w-1/3 bg-social-on-media" /></div></div></>}
          {isStory && <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-3 text-social-on-media"><span className="flex-1 rounded-full border border-social-on-media/60 px-3 py-2 text-[11px]">{post.net === "WhatsApp" ? "Responder" : "Enviar mensaje"}</span><Heart size={20} /><Send size={18} /></div>}
        </div>
        {!vertical && <div className="px-3 pb-3">
          {post.net === "Instagram" ? <><div className="flex items-center justify-between pt-1"><div className="flex items-center">{likeButton}<MessageCircle size={18} className="mx-1" /><Send size={18} className="mx-2" /></div>{isCarousel && <div className="flex gap-1">{BRAKE_SLIDES.map((_, i) => <span key={i} className={`size-1 rounded-full ${slide === i ? "bg-social-verified" : "bg-social-line"}`} />)}</div>}<Button variant="ghost" size="icon" aria-label={saved ? "Quitar guardado" : "Guardar publicación"} aria-pressed={saved} onClick={() => setSaved(!saved)}><Bookmark className={saved ? "fill-current" : ""} /></Button></div><p className="text-xs font-bold">{liked ? "1.201" : "1.200"} Me gusta</p><p className="mt-2 text-xs leading-relaxed"><strong>carsystem.co</strong> {post.copy}</p><p className="mt-1 text-xs font-semibold">{post.cta}</p><p className="mt-2 text-[10px] text-social-verified">#Carsystem #Repuestos #TuRutaSegura</p><p className="mt-2 text-[10px] opacity-60">Ver los 48 comentarios</p></> : <><p className="mt-2 text-xs font-semibold">{post.cta} →</p><div className="mt-3 flex justify-between border-b border-social-line pb-2 text-[10px]"><span>👍 {liked ? "1.201" : "1.200"}</span><span>48 comentarios · 23 compartidos</span></div><div className="mt-1 flex items-center justify-between"><Button variant="ghost" size="sm" aria-pressed={liked} onClick={() => setLiked(!liked)}><ThumbsUp />{liked ? "Te gusta" : "Me gusta"}</Button><span className="flex items-center gap-1 text-[10px]"><MessageCircle size={14} />Comentar</span><Share2 size={16} /></div></>}
        </div>}
      </article>
      <p className="mt-3 text-[11px] text-muted-foreground">{post.day} · {post.hour} · Simulación de publicación</p>
    </aside>
  );
}