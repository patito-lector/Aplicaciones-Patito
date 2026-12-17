import { Link } from "@tanstack/react-router";

/** Shown when a wine or experience address does not exist. */
export function RouteNotFound({ title, text }: { title: string; text: string }) {
  return (
    <section className="flex min-h-svh items-center justify-center bg-carbon px-6 py-40 text-center text-cream">
      <div className="max-w-lg">
        <p className="eyebrow text-terracotta">No encontrado</p>
        <h1 className="mt-6 font-display text-5xl uppercase md:text-6xl">{title}</h1>
        <p className="mt-5 text-cream/75">{text}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link to="/vinos" className="btn border border-cream/60 text-cream hover:bg-cream hover:text-carbon">
            Ver vinos
          </Link>
          <Link to="/experiencias" className="btn bg-cream text-carbon hover:bg-terracotta hover:text-cream">
            Ver experiencias
          </Link>
        </div>
      </div>
    </section>
  );
}

export function RouteError({ onRetry }: { onRetry: () => void }) {
  return (
    <section className="flex min-h-svh items-center justify-center bg-carbon px-6 py-40 text-center text-cream">
      <div className="max-w-lg">
        <h1 className="font-display text-5xl uppercase">Esta página no cargó</h1>
        <p className="mt-5 text-cream/75">Algo salió mal. Puedes intentarlo de nuevo o volver al inicio.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <button type="button" onClick={onRetry} className="btn bg-cream text-carbon hover:bg-terracotta hover:text-cream">
            Reintentar
          </button>
          <Link to="/" className="btn border border-cream/60 text-cream hover:bg-cream hover:text-carbon">
            Ir al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}
