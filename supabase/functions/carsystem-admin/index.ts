import { createClient } from '@supabase/supabase-js';

// Service credentials stay in Supabase's runtime, never in the browser or repo.
Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin') ?? '';
  const allowed = origin === 'https://carsystemdigital.lovable.app' || origin === 'https://id-preview--c153592a-b660-4086-87ce-481cac4e56f8.lovable.app' || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': allowed ? origin : 'https://carsystemdigital.lovable.app', 'Access-Control-Allow-Headers': 'authorization,apikey,content-type,x-client-info', 'Access-Control-Allow-Methods': 'POST,OPTIONS', Vary: 'Origin' };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return reply({ error: 'Método no permitido' }, 405);
  const bearer = req.headers.get('authorization');
  if (!bearer?.startsWith('Bearer ')) return reply({ error: 'Inicia sesión' }, 401);
  const url = Deno.env.get('SUPABASE_URL')!;
  const publicKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const caller = createClient(url, publicKey, { global: { headers: { Authorization: bearer } }, auth: { persistSession: false } });
  const { data, error } = await caller.auth.getUser(bearer.slice(7));
  if (error || !data.user) return reply({ error: 'Sesión inválida' }, 401);
  const role = await caller.rpc('has_role', { _user_id: data.user.id, _role: 'admin' });
  if (role.error || !role.data) return reply({ error: 'Acceso denegado' }, 403);
  try {
    const body = await req.json();
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    if (body.action === 'list') {
      if (!Number.isInteger(body.page) || body.page < 1 || body.page > 1000) return reply({ error: 'Página inválida' }, 400);
      const users = await admin.auth.admin.listUsers({ page: body.page, perPage: 30 });
      if (users.error) return reply({ error: 'No se pudo consultar usuarios' }, 500);
      const roles = await caller.from('user_roles').select('user_id,role');
      if (roles.error) return reply({ error: 'No se pudo consultar permisos' }, 500);
      return reply({ selfId: data.user.id, hasMore: users.data.users.length === 30, users: users.data.users.map(u => ({
        id: u.id, email: u.email ?? '', name: String(u.user_metadata?.display_name ?? ''), lastSignIn: u.last_sign_in_at ?? null,
        role: roles.data.some(r => r.user_id === u.id && r.role === 'admin') ? 'admin' : roles.data.some(r => r.user_id === u.id && r.role === 'advisor') ? 'advisor' : 'cliente',
      })) });
    }
    if (body.action === 'change_password') {
      if (typeof body.userId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.userId) || typeof body.password !== 'string' || body.password.length < 12 || body.password.length > 128) return reply({ error: 'Datos inválidos' }, 400);
      const changed = await admin.auth.admin.updateUserById(body.userId, { password: body.password });
      return changed.error ? reply({ error: 'No se pudo cambiar la contraseña' }, 400) : reply({ ok: true });
    }
    return reply({ error: 'Acción inválida' }, 400);
  } catch { return reply({ error: 'Solicitud inválida' }, 400); }
});
