import { createFileRoute } from '@tanstack/react-router';
import { Suspense } from 'react';
import { cdcHead } from '@/lib/cdc-head';
import { Credits } from '@/components/cdc-app/Credits';
export const Route=createFileRoute('/app/creditos')({head:()=>cdcHead('Créditos B2C y B2B','Solicitudes de prueba para Carsystem, Addi y Sistecrédito.'),component:()=> <Suspense fallback={<p>Cargando…</p>}><Credits/></Suspense>});
