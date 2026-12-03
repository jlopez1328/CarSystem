// @vitest-environment node
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, afterAll, beforeEach, describe, expect, it } from "vitest";
import { quoteRequestSchema, closeQuoteSchema } from "@/lib/quote-workflow";

const customer = "00000000-0000-4000-8000-000000000001";
const admin = "00000000-0000-4000-8000-000000000002";
const advisor = "00000000-0000-4000-8000-000000000003";
const other = "00000000-0000-4000-8000-000000000004";
const id = "10000000-0000-4000-8000-000000000001";
const nextId = "10000000-0000-4000-8000-000000000002";
let db: PGlite;
function request(key = id, product = "P1", quantity = 1) {
  return {
    key,
    contactName: "Cliente prueba",
    contact: "equipo@example.test",
    clientType: "Taller",
    channel: "Web",
    vehicleBrand: "Renault",
    vehicleLine: "Logan",
    vehicleYear: 2020,
    need: "Filtro de aceite",
    items: [{ id: product, quantity }],
    consent: true,
    consentVersion: "CDC-prototipo-2026-12-v1",
    followupConsent: false,
  };
}
async function login(uid: string | null) {
  await db.exec("RESET ROLE");
  await db.query("select set_config('test.uid',$1,false)", [uid ?? ""]);
  await db.exec(uid ? "SET ROLE authenticated" : "SET ROLE anon");
}
async function submit(payload = request()) {
  return (
    await db.query<{ receipt: { id: string; status: string; total: number } }>(
      "select public.cdc_quote_submit($1::jsonb) as receipt",
      [JSON.stringify(payload)],
    )
  ).rows[0]!.receipt;
}
async function action(what: string, payload = {}, quote = id) {
  return (
    await db.query<{ receipt: { status: string; total: number } }>(
      "select public.cdc_quote_action($1::uuid,$2,$3::jsonb) as receipt",
      [quote, what, JSON.stringify(payload)],
    )
  ).rows[0]!.receipt;
}
async function stock() {
  return Number(
    (
      await db.query<{ stock: number }>(
        "select stock from public.cdc_prototype_inventory where product_id='P1'",
      )
    ).rows[0]!.stock,
  );
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated;
    CREATE SCHEMA auth; GRANT USAGE ON SCHEMA auth TO anon,authenticated;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('test.uid',true),'')::uuid $$;
    GRANT EXECUTE ON FUNCTION auth.uid() TO anon,authenticated;
    CREATE TABLE auth.users(id uuid PRIMARY KEY);
    INSERT INTO auth.users VALUES ('${customer}'),('${admin}'),('${advisor}'),('${other}');
    CREATE TYPE public.app_role AS ENUM('admin','advisor');
    CREATE TABLE public.user_roles(user_id uuid,role public.app_role);
    INSERT INTO public.user_roles VALUES ('${admin}','admin'),('${advisor}','advisor');
    CREATE TABLE public.profiles(id uuid PRIMARY KEY,display_name text);
    CREATE TABLE public.products(id text PRIMARY KEY,name text,price numeric,stock int);
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon,authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon,authenticated;
    INSERT INTO public.products VALUES ('P1','Filtro',100,2),('P0','Bateria',200,0);
    CREATE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
  `);
  await db.exec(readFileSync("supabase/migrations/202612030001_quote_workflow.sql", "utf8"));
  await db.exec(readFileSync("supabase/migrations/202612030003_prototype_inventory.sql", "utf8"));
}, 30_000);
afterAll(async () => {
  await db?.close();
});
beforeEach(async () => {
  await db.exec(
    "RESET ROLE; TRUNCATE public.cdc_inventory_events,public.cdc_quote_events,public.cdc_quote_workflows RESTART IDENTITY; UPDATE public.cdc_prototype_inventory i SET stock=p.stock FROM public.products p WHERE p.id=i.product_id;",
  );
  await login(customer);
});

describe("Solicitud y cierre ejecutados en PostgreSQL", () => {
  it("responde automáticamente con precio y vigencia sin descontar existencias", async () => {
    const q = await submit();
    expect(q.status).toBe("Respondida");
    expect(Number(q.total)).toBe(100);
    expect(await stock()).toBe(2);
    const mine = await db.query<{ receipt: { expires_at: string; response_type: string } }>(
      "select public.cdc_quote_mine() as receipt",
    );
    expect(mine.rows[0]!.receipt.expires_at).toBeTruthy();
    expect(mine.rows[0]!.receipt.response_type).toBe("Automática");
  });
  it("guarda pendiente sin stock y sin referencia", async () => {
    expect((await submit(request(id, "P0"))).status).toBe("Pendiente");
    expect((await submit({ ...request(nextId), items: [] })).status).toBe("Pendiente");
  });
  it("no crea duplicados al repetir el envío", async () => {
    await submit();
    await submit();
    expect((await db.query("select public.cdc_quote_mine()")).rows).toHaveLength(1);
  });
  it("no revela una solicitud ajena por su clave de idempotencia", async () => {
    await submit();
    await login(other);
    await expect(submit()).rejects.toThrow("Solicitud no disponible");
  });
  it("rechaza una solicitud anónima", async () => {
    await login(null);
    await expect(submit()).rejects.toThrow();
  });
  it("exige consentimiento en base de datos", async () => {
    await expect(submit({ ...request(), consent: false })).rejects.toThrow("autorizar");
  });
  it("exige canal en base de datos", async () => {
    await expect(submit({ ...request(), channel: "" })).rejects.toThrow();
  });
  it("rechaza cantidades negativas, fraccionarias y duplicados", async () => {
    await expect(submit(request(id, "P1", -1))).rejects.toThrow("Cantidad");
    await expect(submit(request(id, "P1", 1.5))).rejects.toThrow("Cantidad");
    await expect(
      submit({
        ...request(),
        items: [
          { id: "P1", quantity: 1 },
          { id: "P1", quantity: 1 },
        ],
      }),
    ).rejects.toThrow("duplicadas");
  });
  it("oculta solicitudes a clientes y asesores no asignados por RLS", async () => {
    await submit();
    expect((await db.query("select * from public.cdc_quote_workflows")).rows).toHaveLength(0);
    await expect(action("Ganada")).rejects.toThrow("Acceso denegado");
    await login(advisor);
    expect((await db.query("select * from public.cdc_quote_workflows")).rows).toHaveLength(0);
    await expect(action("Ganada")).rejects.toThrow("Acceso denegado");
    await login(other);
    expect((await db.query("select public.cdc_quote_mine()")).rows).toHaveLength(0);
  });
  it("permite que gerencia asigne y que el asesor asignado cierre", async () => {
    await submit();
    await login(admin);
    await action("Asignar", { advisorId: advisor });
    await login(advisor);
    expect((await db.query("select * from public.cdc_quote_workflows")).rows).toHaveLength(1);
    await expect(action("Asignar", { advisorId: advisor })).rejects.toThrow("Solo administración");
    expect((await action("Ganada")).status).toBe("Ganada");
    expect(await stock()).toBe(1);
  });
  it("el doble cierre no duplica el descuento ni la auditoría", async () => {
    await submit();
    await login(admin);
    await Promise.all([action("Ganada"), action("Ganada")]);
    expect(await stock()).toBe(1);
    expect(
      (await db.query("select * from public.cdc_quote_events where action='Ganada'")).rows,
    ).toHaveLength(1);
  });
  it("dos cierres compiten por la última unidad y solo uno gana", async () => {
    await submit(request(id, "P1", 2));
    await submit(request(nextId, "P1", 2));
    await login(admin);
    const results = await Promise.allSettled([action("Ganada"), action("Ganada", {}, nextId)]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await stock()).toBe(0);
    await db.exec("RESET ROLE");
    expect(
      Number(
        (await db.query<{ stock: number }>("select stock from public.products where id='P1'"))
          .rows[0]!.stock,
      ),
    ).toBe(2);
  });
  it("exige motivo para pérdida y conserva stock", async () => {
    await submit();
    await login(admin);
    await expect(action("Perdida")).rejects.toThrow("motivo");
    await expect(action("Perdida", { reason: "Otro", detail: "" })).rejects.toThrow("Explica");
    await action("Perdida", { reason: "Precio" });
    expect(await stock()).toBe(2);
    await expect(action("Ganada")).rejects.toThrow("cerrada");
  });
  it("no gana pendientes ni vencidas", async () => {
    await submit(request(id, "P0"));
    await login(admin);
    await expect(action("Ganada")).rejects.toThrow("vigente");
    await login(customer);
    await submit(request(nextId));
    await db.exec(
      `RESET ROLE; UPDATE public.cdc_quote_workflows SET expires_at=now()-interval '1 day' WHERE id='${nextId}'`,
    );
    await login(admin);
    await expect(action("Ganada", {}, nextId)).rejects.toThrow("vigente");
  });
  it("confirma una pendiente con snapshot calculado en servidor y guarda auditoría", async () => {
    await submit(request(id, "P0"));
    await login(admin);
    await action("Borrador IA", {
      state: "No disponible",
      urgency: "Por revisar",
      draft: "Revisión manual",
    });
    const q = await action("Confirmar", {
      items: [{ id: "P1", quantity: 1, price: 1 }],
      response: "Compatibilidad revisada por el asesor",
    });
    expect(Number(q.total)).toBe(100);
    expect(q.status).toBe("Respondida");
    await action("Ganada");
    expect(await stock()).toBe(1);
    expect(
      (await db.query("select * from public.cdc_quote_events where action='Confirmar'")).rows,
    ).toHaveLength(1);
  });
  it("conserva el precio acordado aunque cambie el catálogo", async () => {
    await submit();
    await db.exec("RESET ROLE; UPDATE public.products SET price=150 WHERE id='P1'");
    await login(admin);
    expect(Number((await action("Ganada")).total)).toBe(100);
    await db.exec("RESET ROLE; UPDATE public.products SET price=100 WHERE id='P1'");
  });
  it("impide escrituras directas y ejecución de helpers privados", async () => {
    await submit();
    await login(admin);
    await expect(db.query("update public.cdc_prototype_inventory set stock=999")).rejects.toThrow(
      "permission denied",
    );
    await expect(db.query("update public.cdc_quote_workflows set total=1")).rejects.toThrow(
      "permission denied",
    );
    await expect(db.query("select public.cdc_quote_snapshot('[]')")).rejects.toThrow(
      "permission denied",
    );
  });
});

describe("Validación del formulario", () => {
  it("rechaza consentimiento sin marcar y canal vacío", () => {
    expect(quoteRequestSchema.safeParse({ ...request(), consent: false }).success).toBe(false);
    expect(quoteRequestSchema.safeParse({ ...request(), channel: "" }).success).toBe(false);
  });
  it("permite seguimiento sin autorizar y lista vacía para revisión manual", () => {
    expect(quoteRequestSchema.safeParse({ ...request(), items: [] }).success).toBe(true);
  });
  it("valida el motivo de pérdida en servidor", () => {
    expect(closeQuoteSchema.safeParse({ id, outcome: "Perdida" }).success).toBe(false);
  });
});

describe("Inventario auditado de prototipo", () => {
  const adjust = (quantity: number, reason = "Conteo físico de prueba") =>
    db.query("select public.cdc_adjust_prototype_stock($1,$2,$3)", ["P1", quantity, reason]);
  it("solo gerencia ajusta existencias y exige motivo", async () => {
    await expect(adjust(5)).rejects.toThrow("Solo administración");
    await login(advisor);
    await expect(adjust(5)).rejects.toThrow("Solo administración");
    await login(admin);
    await expect(adjust(-1)).rejects.toThrow("cantidad válida");
    await expect(adjust(5, "")).rejects.toThrow("motivo");
    expect(await stock()).toBe(2);
  });
  it("registra antes/después y repetir el mismo conteo no duplica movimientos", async () => {
    await login(admin);
    await adjust(8);
    await adjust(8);
    expect(await stock()).toBe(8);
    const result = await db.query<{ previous_stock: number; new_stock: number }>(
      "select * from public.cdc_inventory_events",
    );
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.previous_stock).toBe(2);
    expect(result.rows[0]?.new_stock).toBe(8);
  });
  it("el cierre registra un solo movimiento enlazado a la cotización", async () => {
    await submit();
    await login(admin);
    await action("Ganada");
    await action("Ganada");
    const result = await db.query<{ quote_id: string; new_stock: number }>(
      "select * from public.cdc_inventory_events",
    );
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.quote_id).toBe(id);
    expect(result.rows[0]?.new_stock).toBe(1);
  });
  it("los clientes no pueden leer movimientos ni escribir inventario directamente", async () => {
    await login(admin);
    await adjust(8);
    await login(customer);
    expect((await db.query("select * from public.cdc_inventory_events")).rows).toHaveLength(0);
    await expect(
      db.query(
        "insert into public.cdc_inventory_events(product_id,previous_stock,new_stock,reason) values ('P1',8,9,'falso')",
      ),
    ).rejects.toThrow();
  });
});
