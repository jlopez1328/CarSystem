import { createFileRoute } from '@tanstack/react-router';
import { Suspense } from 'react';
import { cdcHead } from '@/lib/cdc-head';
import { Assistant } from '@/components/cdc-app/Assistant';
export const Route=createFileRoute('/app/asistente')({head:()=>cdcHead('Torque asistente IA','Asistente CDC conectado al catálogo de repuestos.'),component:()=> <Suspense fallback={<p>Cargando…</p>}><Assistant/></Suspense>});
