import { createServerFn } from "@tanstack/react-start";
import { createAppClient } from "./supabase/client";
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await createAppClient().from("products").select("*").order("name");
  if (error) throw new Error("No se pudo cargar el catálogo");
  return data;
});
