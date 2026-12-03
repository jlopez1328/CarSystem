import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Package, FileText, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function PublicPortal() {
  const [tab, setTab] = useState('orders');
  return <section><p className="font-mono text-xs text-accent">CLIENTE VISITANTE</p><h1 className="mt-2 text-2xl">Mi portal cliente</h1>
    <div className="my-6 flex flex-wrap gap-2">{[{id:'orders',title:'Mis pedidos',icon:Package},{id:'invoices',title:'Facturas y comprobantes',icon:FileText},{id:'requests',title:'Mis solicitudes',icon:ClipboardList}].map(t => <Button key={t.id} variant={tab===t.id?'default':'outline'} onClick={() => setTab(t.id)}><t.icon/>{t.title}</Button>)}</div>
    <div className="border-y border-border py-8"><h2 className="text-lg">{tab==='orders'?'Sin pedidos visibles':tab==='invoices'?'Sin documentos visibles':'Sin solicitudes visibles'}</h2><p className="my-4 max-w-xl text-sm text-muted-foreground">Tu actividad es privada. Puedes seguir visitando CDC sin registrarte; para consultar tus propios registros, entra con tu cuenta.</p><div className="flex flex-wrap gap-3"><Button asChild variant="outline"><Link to="/app/tienda">Explorar tienda</Link></Button><Button asChild><Link to="/app/acceso">Consultar mi actividad</Link></Button></div></div>
  </section>;
}