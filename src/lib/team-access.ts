import { redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';

export async function requireTeamRole() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw redirect({ to: '/auth' });
  const { data, error } = await supabase.from('user_roles').select('role').eq('user_id', user.id);
  if (error || !data?.some(row => row.role === 'admin' || row.role === 'advisor')) {
    throw redirect({ to: '/equipo' });
  }
}