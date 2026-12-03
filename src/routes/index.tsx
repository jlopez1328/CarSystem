import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/carsystem/Sections";
import { getModulesForRole } from "@/components/carsystem/modules";
import { useAccess } from '@/components/carsystem/AccessProvider';

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Carsystem Digital Connect — Póster interdisciplinar" },
      { name: "description", content: "Boceto interactivo de la solución integrada para buscar, cotizar y comprar repuestos en Carsystem." },
      { property: "og:title", content: "Carsystem Digital Connect — Póster interdisciplinar" },
      { property: "og:description", content: "Diagnóstico, propuesta, tienda, plataforma, aportes, plan, impacto y redes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { role } = useAccess();
  return (
    <>
      <Hero />
      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="font-mono text-sm uppercase tracking-widest text-accent">Módulos de la solución</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {getModulesForRole(role).map((m) => (
            <Link key={m.to} to={m.to} className="lift group flex flex-col border border-border bg-metal p-5">
              <div className="flex items-start justify-between">
                <span className="font-mono text-3xl text-primary">{m.n}</span>
                <ArrowUpRight className="text-muted-foreground transition group-hover:text-accent" />
              </div>
              <p className="text-chrome mt-4 font-display text-xl">{m.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">{m.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
