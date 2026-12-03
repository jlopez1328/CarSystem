export const rubric = [
  { title: 'Diagnóstico con evidencia', weight: 15, text: 'Problema prioritario, a quién afecta y cuándo. Fricciones sustentadas en datos reales y documentos del expediente.', to: '/diagnostico' },
  { title: 'Propuesta comercial y e-commerce', weight: 10, text: 'Catálogo, cotización y compra para talleres B2B y particulares B2C. Boceto y ventas sin fricciones.', to: '/tienda' },
  { title: 'Marketing, contenidos e integración', weight: 15, text: 'Unir marketing y comunidades, e-commerce, web, cloud, datos e IA alrededor de la misma solución.', to: '/redes' },
  { title: 'Diseño técnico, viabilidad y seguridad', weight: 15, text: 'Diagrama de arquitectura o prototipo. Implementación, riesgos y controles básicos.', to: '/plan' },
  { title: 'Flujo operativo, datos e IA', weight: 10, text: 'Admisión → almacenaje → stock (VIN) → producción (pedido). Diagrama o tabla con puntos de captura de datos y uso de IA.', to: '/propuesta' },
  { title: 'Impacto y defensa ejecutiva', weight: 15, text: 'Beneficios con al menos un KPI y su línea base real. Siguientes pasos comunicados con claridad.', to: '/impacto' },
  { title: 'Sustentación del caso de negocio', weight: 20, text: 'Presentar la mejora a Carsystem mediante video o exposición de tres minutos.', to: '/aportes' },
] as const;
export function weightedGrade(grades: number[]) { return rubric.reduce((sum,r,i) => sum + Math.max(0,Math.min(5,grades[i] ?? 0)) * r.weight / 100, 0); }