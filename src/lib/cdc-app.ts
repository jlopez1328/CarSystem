import { queryOptions } from '@tanstack/react-query';
import { getOperations } from './cdc-app.functions';
export const operationsQuery = queryOptions({queryKey:['cdc-operations'],queryFn:()=>getOperations()});
export const ORDER_STATUSES = ['Recibido','En preparación','Enviado','Entregado','Cancelado'] as const;
export const REQUEST_STATUSES = ['Pendiente','En revisión','Aprobada de prueba','Rechazada','Resuelta'] as const;
export function salesSummary(orders:{total:number;status:string}[]) { const active=orders.filter(o=>o.status!=='Cancelado'); return {count:active.length,total:active.reduce((s,o)=>s+Number(o.total),0),delivered:active.filter(o=>o.status==='Entregado').length}; }
export function canAccessOperations(role:string) {return role==='advisor'||role==='admin';}
