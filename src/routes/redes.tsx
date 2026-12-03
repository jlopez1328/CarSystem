import { createFileRoute } from "@tanstack/react-router";
import { ParrillaSection } from "@/components/carsystem/Sections";
import { ModuleNav } from "@/components/carsystem/ModuleNav";

export const Route = createFileRoute("/redes")({
  head: () => ({
    meta: [
      { title: "Parrilla de redes sociales — Carsystem Digital Connect" },
      { name: "description", content: "Calendario semanal de contenido para redes de Carsystem." },
      { property: "og:title", content: "Parrilla de redes sociales — Carsystem Digital Connect" },
      { property: "og:description", content: "Calendario semanal de contenido para redes de Carsystem." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <ParrillaSection />
      <ModuleNav current="/redes" />
    </>
  );
}
