import { Link } from '@tanstack/react-router';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useAccess } from '@/components/carsystem/AccessProvider';
import { operationsQuery } from '@/lib/cdc-app';
import { registerCustomer } from '@/lib/cdc-app.functions';
export function AccountGate({children}:{children:ReactNode}){const {signedIn,loading}=useAccess();if(loading)return <p>Verificando acceso…</p>;if(!signedIn)return <section className="py-10"><h1 className="text-2xl">Tu espacio privado CDC</h1><p className="my-4 text-muted-foreground">Inicia sesión para consultar tus pedidos, comprobantes y solicitudes.</p><Button asChild><Link to="/app/acceso">Acceder como cliente</Link></Button></section>;return <CustomerProfile>{children}</CustomerProfile>;}
function CustomerProfile({children}:{children:ReactNode}){const {data}=useSuspenseQuery(operationsQuery);const {name}=useAccess();const qc=useQueryClient();const [display,setDisplay]=useState(name);const [phone,setPhone]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);if(data.customers.some(c=>c.user_id===data.userId))return children;
async function save(e:React.FormEvent){e.preventDefault();setBusy(true);try{await registerCustomer({data:{name:display,phone}});await qc.invalidateQueries({queryKey:['cdc-operations']});}catch(e){setError(e instanceof Error?e.message:'No se pudo guardar');}finally{setBusy(false);}}
return <form onSubmit={save} className="mx-auto max-w-md space-y-4 py-8"><h1 className="text-2xl">Tus datos de cliente</h1><label className="block">Nombre<input required minLength={2} value={display} onChange={e=>setDisplay(e.target.value)} className="mt-1 w-full border border-input bg-background p-3"/></label><label className="block">Teléfono (opcional)<input value={phone} onChange={e=>setPhone(e.target.value)} className="mt-1 w-full border border-input bg-background p-3"/></label><Button disabled={busy}>Guardar mis datos</Button>{error&&<p role="alert">{error}</p>}</form>;}
