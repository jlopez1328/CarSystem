import { requireTeamRole } from "@/lib/team-access";
import { createFileRoute } from "@tanstack/react-router";
import { Resumen } from "@/components/carsystem/Sections";
import { ModuleNav } from "@/components/carsystem/ModuleNav";

export const Route = createFileRoute("/_authenticated/resumen")({
  beforeLoad: requireTeamRole,
  head: () => ({
    meta: [
      { title: "Resumen — Carsystem Digital Connect" },
      { name: "description", content: "La solución Carsystem Digital Connect en una mirada: póster interdisciplinar integrado y los cuatro pilares técnicos." },
      { property: "og:title", content: "Resumen — Carsystem Digital Connect" },
      { property: "og:description", content: "Póster interdisciplinar integrado y pilares técnicos de la solución para el ecosistema de repuestos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <Resumen />
      <ModuleNav current="/resumen" />
    </>
  );
}
