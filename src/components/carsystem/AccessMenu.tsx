import { Link, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { LogIn, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAccess } from './AccessProvider';
export function AccessMenu() {
  const { signedIn, role, name } = useAccess();
  const queryClient = useQueryClient(); const navigate = useNavigate();
  async function exit() { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: '/auth', replace: true }); }
  return <div className="flex shrink-0 items-center gap-2">{signedIn ? <><Button asChild variant="outline" size="sm"><Link to="/equipo">{role === 'admin' ? 'Administrador' : role === 'advisor' ? 'Asesor' : 'Mi acceso'}</Link></Button><Button variant="ghost" size="icon" title={`Cerrar sesión de ${name}`} aria-label="Cerrar sesión" onClick={exit}><LogOut /></Button></> : <Button asChild variant="outline" size="sm"><Link to="/auth"><LogIn /> Acceso equipo</Link></Button>}</div>;
}