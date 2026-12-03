import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { KeyRound, Save, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { listUsers, changeUserRole, changeUserPassword } from '@/lib/users.functions';
import { USER_ROLES, type UserRole } from '@/lib/user-management';

const labels = { cliente: 'Cliente', advisor: 'Asesor comercial', admin: 'Administrador' };
export function UserManagement() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const fetchUsers = useServerFn(listUsers);
  const setRole = useServerFn(changeUserRole);
  const setPasswordForUser = useServerFn(changeUserPassword);
  const qc = useQueryClient();
  const { data, isPending, error } = useQuery({ queryKey: ['cdc-users', page], queryFn: () => fetchUsers({ data: { page } }) });
  async function updateRole(userId: string, role: UserRole) {
    if (!window.confirm(`¿Cambiar los permisos de esta cuenta a ${labels[role]}?`)) return;
    setBusy(true); setMessage('');
    try { await setRole({ data: { userId, role } }); await qc.invalidateQueries(); setMessage('Permisos actualizados. El acceso se comprobará de nuevo al abrir cada área.'); }
    catch (e) { setMessage(e instanceof Error ? e.message : 'No se pudo guardar'); } finally { setBusy(false); }
  }
  async function savePassword(e: React.FormEvent) {
    e.preventDefault(); if (!selected) return;
    if (password !== confirm) { setMessage('Las contraseñas no coinciden.'); return; }
    setBusy(true); setMessage('');
    try { await setPasswordForUser({ data: { userId: selected, password } }); setSelected(null); setMessage('Contraseña cambiada. Comunícala al titular por un canal privado.'); }
    catch (e) { setMessage(e instanceof Error ? e.message : 'No se pudo cambiar'); } finally { setPassword(''); setConfirm(''); setBusy(false); }
  }
  return <section className="py-4">
    <h2 className="text-xl">Usuarios y permisos</h2>
    <p className="mt-2 text-sm text-muted-foreground">Cliente: contenido público y su actividad privada. Asesor: clientes asignados y ventas. Administrador: todos los módulos y gestión.</p>
    <label className="my-5 flex items-center gap-2 border border-input px-3"><Search size={18}/><input aria-label="Buscar usuarios de esta página" placeholder="Nombre o correo" className="min-w-0 flex-1 bg-transparent py-3" value={search} onChange={e => setSearch(e.target.value)}/></label>
    {message && <p role="status" className="my-4 text-sm text-accent">{message}</p>}
    {isPending && <p>Cargando usuarios…</p>}{error && <p role="alert">No se pudieron cargar los usuarios.</p>}
    {data?.users.filter(u => `${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase())).map(u => <article key={u.id} className="border-b border-border py-5">
      <div className="flex flex-wrap items-center justify-between gap-4"><div className="min-w-0"><h3 className="break-words text-base">{u.name || u.email}</h3><p className="break-all text-sm text-muted-foreground">{u.email}</p><p className="mt-1 text-xs text-muted-foreground">{u.lastSignIn ? `Último acceso: ${new Date(u.lastSignIn).toLocaleDateString('es-CO')}` : 'Sin acceso registrado'}{u.id === data.selfId ? ' · Tu cuenta' : ''}</p></div>
        <div className="flex flex-wrap gap-3"><label className="text-xs">Permisos<select aria-label={`Rol de ${u.email}`} disabled={busy || u.id === data.selfId} value={u.role} onChange={e => updateRole(u.id, e.target.value as UserRole)} className="mt-1 block max-w-full border border-input bg-background p-2">{USER_ROLES.map(r => <option value={r} key={r}>{labels[r]}</option>)}</select></label><Button variant="outline" disabled={busy} onClick={() => { setSelected(selected === u.id ? null : u.id); setPassword(''); setConfirm(''); }}><KeyRound/>Cambiar contraseña</Button></div></div>
      {selected === u.id && <form onSubmit={savePassword} className="mt-5 max-w-md space-y-3"><label className="block text-sm">Nueva contraseña<input type="password" aria-label="Nueva contraseña del usuario" required minLength={12} maxLength={128} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} className="mt-1 w-full border border-input bg-background p-3"/></label><label className="block text-sm">Confirmar contraseña<input type="password" required minLength={12} aria-label="Confirmar contraseña del usuario" autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} className="mt-1 w-full border border-input bg-background p-3"/></label><Button disabled={busy}><Save/>Guardar contraseña</Button></form>}
    </article>)}
    {data && !data.users.length && <p>No hay usuarios registrados.</p>}
    <div className="mt-5 flex items-center gap-3"><Button variant="outline" size="icon" aria-label="Página anterior de usuarios" disabled={page === 1 || busy} onClick={() => setPage(p => p - 1)}><ChevronLeft/></Button><span className="text-sm">Página {page}</span><Button variant="outline" size="icon" aria-label="Página siguiente de usuarios" disabled={!data?.hasMore || busy} onClick={() => setPage(p => p + 1)}><ChevronRight/></Button></div>
  </section>;
}