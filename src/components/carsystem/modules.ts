import { canViewAdvisor, type AccessRole } from '@/lib/access';

export const MODULES = [
  { to: "/resumen", n: "00", label: "Resumen", desc: "La solución completa en una mirada: póster integrado y pilares técnicos." },
  { to: "/diagnostico", n: "01", label: "Diagnóstico", desc: "Clientes, recorrido, fricciones y causas raíz." },
  { to: "/propuesta", n: "02", label: "Propuesta", desc: "Flujo único FURC, arquitectura y propuesta de valor." },
  { to: "/tienda", n: "03", label: "Tienda", desc: "Catálogo en línea, carrito y checkout con crédito." },
  { to: "/boceto", n: "04", label: "Plataforma", desc: "Portal, asistente IA, panel asesor y dashboard." },
  { to: "/aportes", n: "05", label: "Aportes", desc: "Contribución de las 7 disciplinas." },
  { to: "/plan", n: "06", label: "Plan", desc: "Fases, recursos, responsables y prioridades." },
  { to: "/impacto", n: "07", label: "Impacto", desc: "KPIs, beneficios, riesgos y próximos pasos." },
  { to: "/redes", n: "08", label: "Redes", desc: "Parrilla de contenido semanal." },
] as const;

export const getModulesForRole = (role: AccessRole) => MODULES.filter(m =>
  (m.to !== '/resumen' && m.to !== '/plan') || canViewAdvisor(role)
);
