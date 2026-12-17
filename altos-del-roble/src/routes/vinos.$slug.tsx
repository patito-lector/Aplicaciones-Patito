import { createFileRoute, Link, notFound, type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { Reveal } from "@/components/motion/Reveal";
import { WineCard } from "@/components/sections/WineCard";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { getWine, wines } from "@/data/wines";
import { formatCLP } from "@/lib/format";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/vinos/$slug")({
  loader: ({ params }) => {
    const wine = getWine(params.slug);
    if (!wine) throw notFound();
    return { name: wine.name, notes: wine.notes };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo(`${loaderData.name} — Vinos`, `${loaderData.notes} Conoce sus notas de cata, maridaje sugerido y precio.`)
      : [...seo("Vino no encontrado — Altos del Roble", "Este vino no está en nuestro catálogo."), { name: "robots", content: "noindex" }],
  }),
  component: WineDetail,
  notFoundComponent: () => <RouteNotFound title="Vino no encontrado" text="Esta botella no está en nuestra cava. Revisa el catálogo completo." />,
  errorComponent: WineError,
});

function WineError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <RouteError
      onRetry={() => {
        void router.invalidate();
        reset();
      }}
    />
  );
}

function WineDetail() {
  const { slug } = Route.useParams();
  const wine = getWine(slug);
  if (!wine) return null;
  const others = wines.filter((w) => w.slug !== wine.slug).slice(0, 3);
  const facts = [
    ["Variedad", wine.variety],
    ["Año", String(wine.year)],
    ["Línea", wine.line],
    ["Crianza", wine.aging],
    ["Temperatura de servicio", wine.serving],
    ["Graduación", wine.alcohol],
  ] as const;

  return (
    <>
      <section className="bg-carbon pb-20 pt-28 text-cream md:pb-28 md:pt-36">
        <div className="mx-auto grid max-w-[92rem] gap-10 px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
          <div className="lg:col-span-5">
            <div className="overflow-hidden lg:sticky lg:top-28">
              <img src={wine.image} alt={`Botella de ${wine.name}`} fetchPriority="high" width={1104} height={1472} className="aspect-[3/4] w-full animate-hero-zoom object-cover" />
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:pt-10">
            <nav aria-label="Ruta" className="eyebrow animate-fade-up text-cream/60">
              <Link to="/vinos" className="link-line">
                Vinos
              </Link>
              <span className="mx-3">/</span>
              {wine.number}
            </nav>
            <p className="eyebrow mt-10 animate-fade-up text-terracotta" style={{ animationDelay: "0.15s" }}>
              {wine.line} · {wine.year}
            </p>
            <h1 className="mt-4 animate-fade-up font-display text-[clamp(2.6rem,6vw,5.5rem)] uppercase leading-[0.95]" style={{ animationDelay: "0.25s" }}>
              {wine.name}
            </h1>
            <p className="mt-6 animate-fade-up font-display text-2xl italic text-linen" style={{ animationDelay: "0.35s" }}>
              {wine.notes}
            </p>
            <p className="mt-6 max-w-xl animate-fade-up text-base leading-[1.9] text-cream/80" style={{ animationDelay: "0.45s" }}>
              {wine.description}
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-y border-cream/20 py-6">
              <p>
                <span className="eyebrow block text-cream/60">Precio por botella · 750 ml</span>
                <span className="mt-1 block font-display text-5xl">{formatCLP(wine.price)}</span>
              </p>
              <Link to="/contacto" search={{ vino: wine.slug }} className="btn bg-cream text-carbon hover:bg-terracotta hover:text-cream">
                Consultar este vino
              </Link>
            </div>

            <Reveal className="mt-12">
              <h2 className="eyebrow text-terracotta">Notas de cata</h2>
              <dl className="mt-5 divide-y divide-cream/15">
                {(["vista", "nariz", "boca"] as const).map((key) => (
                  <div key={key} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-6 py-4">
                    <dt className="font-display text-xl capitalize italic text-linen">{key}</dt>
                    <dd className="text-sm leading-relaxed text-cream/85">{wine.tasting[key]}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal className="mt-12">
              <h2 className="eyebrow text-terracotta">Maridaje sugerido</h2>
              <p className="mt-4 font-display text-3xl leading-snug">{wine.pairing}</p>
            </Reveal>

            <Reveal className="mt-12">
              <h2 className="eyebrow text-terracotta">Ficha</h2>
              <dl className="mt-5 grid gap-x-10 sm:grid-cols-2">
                {facts.map(([label, value]) => (
                  <div key={label} className="border-t border-cream/15 py-4">
                    <dt className="eyebrow text-cream/55">{label}</dt>
                    <dd className="mt-1 text-sm text-cream/90">{value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-background py-20 md:py-28">
        <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-display text-4xl uppercase text-burgundy md:text-6xl">Otros vinos de la casa</h2>
            <Link to="/vinos" className="link-line eyebrow bg-[length:100%_1px] pb-2 text-burgundy">
              Ver catálogo completo →
            </Link>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {others.map((w) => (
              <WineCard key={w.slug} wine={w} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
