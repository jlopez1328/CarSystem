import { createFileRoute } from '@tanstack/react-router';
import { Suspense } from 'react';
import { cdcHead } from '@/lib/cdc-head';
import { AppHome } from '@/components/cdc-app/AppHome';
export const Route=createFileRoute('/app/')({head:()=>cdcHead('CDC App','Información, repuestos y servicios Carsystem.'),component:()=> <Suspense fallback={<p>Cargando…</p>}><AppHome/></Suspense>});
