import { createFileRoute } from "@tanstack/react-router";
import { Aportes } from "@/components/carsystem/Sections";
import { ModuleNav } from "@/components/carsystem/ModuleNav";

export const Route = createFileRoute("/aportes")({
  head: () => ({
    meta: [
      { title: "Aportes disciplinares — Carsystem Digital Connect" },
      { name: "description", content: "Contribución de las siete disciplinas a la solución." },
      { property: "og:title", content: "Aportes disciplinares — Carsystem Digital Connect" },
      { property: "og:description", content: "Contribución de las siete disciplinas a la solución." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <Aportes />
      <ModuleNav current="/aportes" />
    </>
  );
}
