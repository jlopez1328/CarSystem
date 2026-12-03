// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { createAppClient } from "@/lib/supabase/client";
import { SUPABASE_URL } from "@/lib/supabase/config";
afterEach(() => vi.unstubAllGlobals());
describe("Conexión con Supabase propio", () => {
  it("consulta la API nueva con clave pública, sin usarla como JWT", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } }),
    );
    vi.stubGlobal("fetch", fetchMock);
    await createAppClient().from("products").select("id");
    const [url, options] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(String(url)).toContain(SUPABASE_URL + "/rest/v1/products");
    const headers = new Headers(options.headers);
    expect(headers.get("apikey")).toMatch(/^sb_publishable_/);
    expect(headers.has("Authorization")).toBe(false);
  });
  it("conserva el JWT del usuario para aplicar permisos en la base nueva", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } }),
    );
    vi.stubGlobal("fetch", fetchMock);
    await createAppClient("jwt-del-usuario-de-prueba").from("products").select("id");
    const [, options] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(new Headers(options.headers).get("Authorization")).toBe(
      "Bearer jwt-del-usuario-de-prueba",
    );
  });
});
