import { createFileRoute } from '@tanstack/react-router';
import { Suspense } from 'react';
import { cdcHead } from '@/lib/cdc-head';
import { Operations } from '@/components/cdc-app/Operations';
export const Route=createFileRoute('/app/asesor')({head:()=>cdcHead('Mis clientes y ventas','Pedidos y ventas de clientes asignados al asesor comercial.'),component:()=> <Suspense fallback={<p>Cargando…</p>}><Operations/></Suspense>});
