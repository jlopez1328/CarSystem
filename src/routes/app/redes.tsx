import { createFileRoute } from '@tanstack/react-router';
import { Suspense } from 'react';
import { cdcHead } from '@/lib/cdc-head';
import { Parrilla } from '@/components/carsystem/Parrilla';
export const Route=createFileRoute('/app/redes')({head:()=>cdcHead('Contenidos CDC','Parrilla semanal de contenidos y novedades Carsystem.'),component:()=> <Suspense fallback={<p>Cargando…</p>}><><h1 className="mb-6 text-2xl">Contenidos y novedades CDC</h1><Parrilla/></></Suspense>});
