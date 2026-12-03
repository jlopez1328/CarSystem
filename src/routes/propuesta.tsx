import { createFileRoute } from "@tanstack/react-router";
import { Propuesta, Valor } from "@/components/carsystem/Sections";
import { ModuleNav } from "@/components/carsystem/ModuleNav";

export const Route = createFileRoute("/propuesta")({
  head: () => ({
    meta: [
      { title: "Propuesta integrada y valor — Carsystem Digital Connect" },
      { name: "description", content: "Flujo Único Registrado de Cotización y propuesta de valor al cliente." },
      { property: "og:title", content: "Propuesta integrada y valor — Carsystem Digital Connect" },
      { property: "og:description", content: "Flujo Único Registrado de Cotización y propuesta de valor al cliente." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <Propuesta /><Valor />
      <ModuleNav current="/propuesta" />
    </>
  );
}
