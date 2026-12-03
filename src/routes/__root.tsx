import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import cdcLogo from "../assets/cdc-logo.png";
import { ChatWidget } from "../components/carsystem/ChatWidget";
import { getModulesForRole } from "../components/carsystem/modules";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AccessProvider, useAccess } from '@/components/carsystem/AccessProvider';
import { AccessMenu } from '@/components/carsystem/AccessMenu';
import { Button } from '@/components/ui/button';
import { Smartphone } from 'lucide-react';

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Archivo+Black&family=Archivo:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function ModuleLinks() {
  const { role } = useAccess();
  return getModulesForRole(role).map(m => <Link key={m.to} to={m.to} className="shrink-0 px-2 py-1.5 text-xs font-semibold hover:text-accent" activeProps={{ className: "bg-primary text-primary-foreground" }}>{m.label}</Link>);
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const isApp = useRouterState({ select: state => state.location.pathname === '/app' || state.location.pathname.startsWith('/app/') });

  return (
    <QueryClientProvider client={queryClient}>
      <AccessProvider>
      {isApp ? <Outlet /> : <>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="group flex shrink-0 items-center gap-2">
            <img src={cdcLogo} alt="CDC Carsystem Digital Connect" width={1024} height={1024} className="h-11 w-11 object-contain drop-shadow-[0_0_10px_var(--accent)] transition group-hover:scale-110" />
            <span className="leading-none">
              <span className="text-chrome block font-display text-lg">CDC</span>
              <span className="block font-mono text-[9px] uppercase tracking-widest text-accent">Digital Connect</span>
            </span>
          </Link>
          <nav className="order-3 flex w-full gap-0.5 overflow-x-auto md:order-none md:w-auto md:flex-1">
            <ModuleLinks />
          </nav>
          <div className="flex items-center gap-2"><Button asChild size="sm"><Link to="/app"><Smartphone />Ir a la App</Link></Button><AccessMenu /></div>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="border-t border-border bg-secondary py-8 text-secondary-foreground">
        <div className="mx-auto max-w-6xl px-4 text-sm">
          <p className="font-display">Bootcamps Estud-IA</p>
          <p className="mt-1 opacity-70">Alcaldía de Medellín · Sapiencia · IU Esumer — Caso Carsystem. Boceto académico.</p>
        </div>
      </footer>
      <ChatWidget />
      </>}
      </AccessProvider>
    </QueryClientProvider>
  );
}
