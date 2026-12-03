import { createFileRoute } from '@tanstack/react-router';
import { Suspense } from 'react';
import { cdcHead } from '@/lib/cdc-head';
import { AppStore } from '@/components/cdc-app/AppStore';
import { catalogQuery } from '@/lib/catalog-query';
export const Route=createFileRoute('/app/tienda')({loader: ({context}) => context.queryClient.ensureQueryData(catalogQuery),head:()=>cdcHead('Tienda de prueba','Catálogo CDC, carrito y pedidos de prueba.'),component:()=> <Suspense fallback={<p>Cargando…</p>}><AppStore/></Suspense>});
