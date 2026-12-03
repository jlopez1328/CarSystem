import { createFileRoute } from "@tanstack/react-router";
import { Impacto } from "@/components/carsystem/Sections";
import { CaseTrace } from "@/components/carsystem/CaseTrace";
import { ModuleNav } from "@/components/carsystem/ModuleNav";

export const Route = createFileRoute("/impacto")({
  head: () => ({
    meta: [
      { title: "Impacto esperado — Carsystem Digital Connect" },
      { name: "description", content: "Indicadores, beneficios y gestión de riesgos." },
      { property: "og:title", content: "Impacto esperado — Carsystem Digital Connect" },
      { property: "og:description", content: "Indicadores, beneficios y gestión de riesgos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <CaseTrace />
      <Impacto />
      <ModuleNav current="/impacto" />
    </>
  );
}
