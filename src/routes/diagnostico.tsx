import { createFileRoute } from "@tanstack/react-router";
import { Problema } from "@/components/carsystem/Sections";
import { ModuleNav } from "@/components/carsystem/ModuleNav";

export const Route = createFileRoute("/diagnostico")({
  head: () => ({
    meta: [
      { title: "Diagnóstico del problema — Carsystem Digital Connect" },
      { name: "description", content: "Clientes, recorrido del usuario, fricciones y causas raíz en Carsystem." },
      { property: "og:title", content: "Diagnóstico del problema — Carsystem Digital Connect" },
      { property: "og:description", content: "Clientes, recorrido del usuario, fricciones y causas raíz en Carsystem." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <Problema />
      <ModuleNav current="/diagnostico" />
    </>
  );
}
