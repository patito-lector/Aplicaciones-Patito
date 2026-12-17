import { HeadContent, Link, Outlet, createRootRoute, useRouter, useRouterState, type ErrorComponentProps } from "@tanstack/react-router";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { brand } from "@/data/site";
import { seo } from "@/lib/seo";

function NotFoundComponent() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-carbon px-6 py-40 text-cream">
      <div className="max-w-md text-center">
        <p className="eyebrow text-terracotta">Error 404</p>
        <h1 className="mt-6 font-display text-6xl uppercase">Página no encontrada</h1>
        <p className="mt-4 text-sm text-cream/75">La página que buscas no existe o cambió de lugar.</p>
        <div className="mt-8">
          <Link to="/" className="btn bg-cream text-carbon hover:bg-terracotta hover:text-cream">
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-svh items-center justify-center bg-carbon px-6 py-40 text-cream">
      <div className="max-w-md text-center">
        <h1 className="font-display text-5xl uppercase">Esta página no cargó</h1>
        <p className="mt-4 text-sm text-cream/75">Algo salió mal. Puedes intentarlo de nuevo o volver al inicio.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              void router.invalidate();
              reset();
            }}
            className="btn bg-cream text-carbon hover:bg-terracotta hover:text-cream"
          >
            Reintentar
          </button>
          <Link to="/" className="btn border border-cream/60 text-cream hover:bg-cream hover:text-carbon">
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [...seo(`${brand.fullName} — ${brand.slogan}`, brand.description), { name: "author", content: brand.fullName }],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <>
      <HeadContent />
      <SmoothScroll />
      <ScrollProgress />
      <a href="#contenido" className="sr-only bg-cream px-5 py-3 text-sm font-semibold text-carbon focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80]">
        Saltar al contenido
      </a>
      <SiteHeader />
      {/* The key replays the page fade on navigation. */}
      <main id="contenido" key={pathname} className="animate-page-in">
        <Outlet />
      </main>
      <SiteFooter />
    </>
  );
}
