import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getModulesForRole } from "./modules";
import { useAccess } from './AccessProvider';

export function ModuleNav({ current }: { current: string }) {
  const { role } = useAccess();
  const modules = getModulesForRole(role);
  const i = modules.findIndex((m) => m.to === current);
  const prev = modules[i - 1];
  const next = modules[i + 1];
  return (
    <div className="mx-auto flex max-w-6xl justify-between gap-4 px-4 pb-16">
      {prev ? <Link to={prev.to} className="lift flex items-center gap-2 border border-border bg-metal px-4 py-3 text-sm font-semibold"><ArrowLeft size={16} /> {prev.label}</Link> : <Link to="/" className="lift flex items-center gap-2 border border-border bg-metal px-4 py-3 text-sm font-semibold"><ArrowLeft size={16} /> Inicio</Link>}
      {next && <Link to={next.to} className="lift flex items-center gap-2 bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">{next.label} <ArrowRight size={16} /></Link>}
    </div>
  );
}
