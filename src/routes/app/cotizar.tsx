import { createFileRoute } from '@tanstack/react-router';
import { cdcHead } from '@/lib/cdc-head';
import { QuoteBuilder } from '@/components/cdc-app/QuoteBuilder';
export const Route = createFileRoute('/app/cotizar')({ head: () => cdcHead('Cotizador Torque IA', 'Cotiza repuestos sin iniciar sesión con Torque IA.'), component: QuoteBuilder });
