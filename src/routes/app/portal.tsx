import { createFileRoute } from '@tanstack/react-router';
import { Suspense } from 'react';
import { cdcHead } from '@/lib/cdc-head';
import { Portal } from '@/components/cdc-app/Portal';
import { useAccess } from '@/components/carsystem/AccessProvider';
import { PublicPortal } from '@/components/cdc-app/PublicPortal';
import { AccountGate } from '@/components/cdc-app/AccountGate';
export const Route=createFileRoute('/app/portal')({head:()=>cdcHead('Mi portal cliente','Consulta privada de pedidos, comprobantes y solicitudes CDC.'),component:PortalPage});

function PortalPage(){const {signedIn,loading}=useAccess();if(loading)return <p>Cargando…</p>;return signedIn?<Suspense fallback={<p>Cargando…</p>}><AccountGate><Portal/></AccountGate></Suspense>:<PublicPortal/>;}
