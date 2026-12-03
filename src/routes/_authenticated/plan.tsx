import { requireTeamRole } from "@/lib/team-access";
import { createFileRoute } from "@tanstack/react-router";
import { Plan } from "@/components/carsystem/Sections";
import { ModuleNav } from "@/components/carsystem/ModuleNav";

export const Route = createFileRoute("/_authenticated/plan")({
  beforeLoad: requireTeamRole,
  head: () => ({
    meta: [
      { title: "Plan de implementación — Carsystem Digital Connect" },
      { name: "description", content: "Fases, recursos, responsables y prioridades." },
      { property: "og:title", content: "Plan de implementación — Carsystem Digital Connect" },
      { property: "og:description", content: "Fases, recursos, responsables y prioridades." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <Plan />
      <ModuleNav current="/plan" />
    </>
  );
}
