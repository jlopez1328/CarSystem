import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { assertRoleChange } from './user-management';

export const listUsers = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ page: z.number().int().min(1) }))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (role.error || !role.data) throw new Error('Acceso denegado');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.auth.admin.listUsers({ page: data.page, perPage: 30 });
    if (result.error) throw new Error('No se pudieron consultar los usuarios');
    const roles = await context.supabase.from('user_roles').select('user_id,role');
    if (roles.error) throw new Error('No se pudieron consultar los permisos');
    return { selfId: context.userId, hasMore: result.data.users.length === 30, users: result.data.users.map(u => ({
      id: u.id, email: u.email ?? '', name: String(u.user_metadata?.['display_name'] ?? ''),
      lastSignIn: u.last_sign_in_at ?? null,
      role: roles.data.some(r => r.user_id === u.id && r.role === 'admin') ? 'admin' : roles.data.some(r => r.user_id === u.id && r.role === 'advisor') ? 'advisor' : 'cliente',
    })) };
  });

export const changeUserRole = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), role: z.enum(['cliente', 'advisor', 'admin']) }))
  .handler(async ({ data, context }) => {
    assertRoleChange(context.userId, data.userId, data.role);
    const result = await context.supabase.rpc('cdc_set_user_role', { _target: data.userId, _role: data.role });
    if (result.error) throw new Error('No se pudieron cambiar los permisos');
    return true;
  });

export const changeUserPassword = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), password: z.string().min(12).max(128) }))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (role.error || !role.data) throw new Error('Acceso denegado');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.auth.admin.updateUserById(data.userId, { password: data.password });
    if (result.error) throw new Error('No se pudo cambiar la contraseña. Usa una contraseña nueva y segura.');
    return true;
  });