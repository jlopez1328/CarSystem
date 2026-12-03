import { createFileRoute } from '@tanstack/react-router';
import { Suspense, useState } from 'react';
import { useAccess } from '@/components/carsystem/AccessProvider';
import { AdvisorPanel, Dash } from '@/components/carsystem/Sections';
import { ProductManager } from '@/components/carsystem/ProductManager';
import { canViewAdvisor, canViewDashboard } from '@/lib/access';
import { Button } from '@/components/ui/button';
export const Route = createFileRoute('/_authenticated/equipo')({ head: () => ({ meta: [{ title: 'Equipo y administración — CDC' }, { name: 'description', content: 'Panel asesor, inventario y dashboard de Carsystem.' }, { property: 'og:title', content: 'Equipo y administración — CDC' }, { property: 'og:description', content: 'Área privada del equipo Carsystem.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }), component: Equipo });
function Equipo() {
  const { role, loading, name } = useAccess(); const [tab, setTab] = useState('advisor');
  if (loading) return <p className="p-8">Verificando acceso…</p>;
  if (!canViewAdvisor(role)) return <section className="mx-auto max-w-6xl px-4 py-16"><h1 className="text-3xl">Acceso pendiente</h1><p className="mt-4">Tu cuenta aún no tiene permisos de asesor o administrador.</p></section>;
  return <section className="mx-auto max-w-6xl px-4 py-12"><p className="font-mono text-accent">{role === 'admin' ? 'Administrador' : 'Asesor'} · {name}</p><h1 className="mt-2 text-chrome text-3xl">Equipo Carsystem</h1><div className="my-6 flex flex-wrap gap-2"><Button variant={tab === 'advisor' ? 'default' : 'outline'} onClick={() => setTab('advisor')}>Panel asesor</Button>{canViewDashboard(role) && <><Button variant={tab === 'products' ? 'default' : 'outline'} onClick={() => setTab('products')}>Productos</Button><Button variant={tab === 'dashboard' ? 'default' : 'outline'} onClick={() => setTab('dashboard')}>Dashboard</Button></>}</div><Suspense fallback={<p>Cargando productos…</p>}>{tab === 'advisor' && <AdvisorPanel />}{tab === 'products' && role === 'admin' && <ProductManager />}{tab === 'dashboard' && canViewDashboard(role) && <Dash />}</Suspense></section>;
}