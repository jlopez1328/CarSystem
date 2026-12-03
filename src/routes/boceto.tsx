import { createFileRoute } from "@tanstack/react-router";
import { Demo } from "@/components/carsystem/Sections";
import { ModuleNav } from "@/components/carsystem/ModuleNav";

export const Route = createFileRoute("/boceto")({
  head: () => ({
    meta: [
      { title: "Plataforma CDC — Carsystem Digital Connect" },
      { name: "description", content: "Portal cliente, asistente IA, panel asesor y dashboard gerencial." },
      { property: "og:title", content: "Plataforma CDC — Carsystem Digital Connect" },
      { property: "og:description", content: "Portal cliente, asistente IA, panel asesor y dashboard gerencial." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <Demo />
      <ModuleNav current="/boceto" />
    </>
  );
}
