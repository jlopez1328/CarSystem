import { createFileRoute } from '@tanstack/react-router';
import { Suspense } from 'react';
import { cdcHead } from '@/lib/cdc-head';
import { Operations } from '@/components/cdc-app/Operations';
export const Route=createFileRoute('/app/admin')({head:()=>cdcHead('Administración','Inventario, clientes y acceso completo a módulos CDC.'),component:()=> <Suspense fallback={<p>Cargando…</p>}><Operations admin/></Suspense>});
