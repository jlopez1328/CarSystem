import { createFileRoute } from '@tanstack/react-router';
import { cdcHead } from '@/lib/cdc-head';
import { QuoteBuilder } from '@/components/cdc-app/QuoteBuilder';
export const Route = createFileRoute('/app/cotizar')({ head: () => cdcHead('Solicitud y cotización', 'Solicita repuestos y consulta tus cotizaciones de prueba.'), component: QuoteBuilder });
