import { createFileRoute } from "@tanstack/react-router";
import { CatalogoSection } from "@/components/carsystem/Sections";
import { ModuleNav } from "@/components/carsystem/ModuleNav";
import { catalogQuery } from '@/lib/catalog-query';

export const Route = createFileRoute("/tienda")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => ({
    meta: [
      { title: "Tienda en línea — Carsystem Digital Connect" },
      { name: "description", content: "Catálogo de repuestos, carrito de compras y checkout con crédito." },
      { property: "og:title", content: "Tienda en línea — Carsystem Digital Connect" },
      { property: "og:description", content: "Catálogo de repuestos, carrito de compras y checkout con crédito." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <CatalogoSection />
      <ModuleNav current="/tienda" />
    </>
  );
}
