import { createFileRoute, Link, notFound, type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { Clock, Users } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { PageHero } from "@/components/site/PageHero";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { experiences, getExperience } from "@/data/experiences";
import { formatCLP } from "@/lib/format";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/experiencias/$slug")({
  loader: ({ params }) => {
    const experience = getExperience(params.slug);
    if (!experience) throw notFound();
    return { name: experience.name, summary: experience.summary };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo(`${loaderData.name} — Experiencias`, loaderData.summary)
      : [...seo("Experiencia no encontrada — Altos del Roble", "Esta experiencia no está disponible."), { name: "robots", content: "noindex" }],
  }),
  component: ExperienceDetail,
  notFoundComponent: () => <RouteNotFound title="Experiencia no encontrada" text="No encontramos esta experiencia. Revisa todas las que ofrecemos." />,
  errorComponent: ExperienceError,
});

function ExperienceError({ reset }: ErrorComponentProps) {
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

function ExperienceDetail() {
  const { slug } = Route.useParams();
  const experience = getExperience(slug);
  if (!experience) return null;
  const others = experiences.filter((e) => e.slug !== experience.slug);

  return (
    <>
      <PageHero image={experience.image} imageAlt={experience.imageAlt} eyebrow={`Experiencia ${experience.number}${experience.featured ? " · La más exclusiva" : ""}`} title={[experience.name]} subtitle={experience.summary} />

      <section className="bg-background py-20 md:py-32">
        <div className="mx-auto grid max-w-[92rem] gap-14 px-6 lg:grid-cols-12 lg:px-10">
          <Reveal className="lg:col-span-6">
            <p className="eyebrow text-terracotta">Qué incluye</p>
            <ol className="mt-8">
              {experience.includes.map((line, i) => (
                <li key={line} className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-4 border-t border-border py-5 last:border-b">
                  <span className="font-display text-xl text-terracotta">0{i + 1}</span>
                  <span className="font-display text-2xl text-carbon md:text-3xl">{line}</span>
                </li>
              ))}
            </ol>
            <p className="mt-10 text-sm leading-[1.9] text-wood">
              <span className="eyebrow mb-2 block text-muted-foreground">Ideal para</span>
              {experience.ideal}
            </p>
          </Reveal>

          <Reveal delay={0.15} className="lg:col-span-5 lg:col-start-8">
            <div className={experience.featured ? "bg-burgundy p-8 text-cream md:p-12 lg:sticky lg:top-28" : "bg-linen p-8 text-carbon md:p-12 lg:sticky lg:top-28"}>
              <p className="eyebrow opacity-70">Valor</p>
              <p className="mt-3 font-display text-6xl">{formatCLP(experience.price)}</p>
              <p className="eyebrow mt-2 opacity-70">por {experience.unit}</p>
              <ul className="mt-8 space-y-3 border-t border-current/20 pt-6 text-sm">
                <li className="flex items-center gap-3">
                  <Clock className="size-4" strokeWidth={1.5} /> Duración: {experience.duration}
                </li>
                <li className="flex items-center gap-3">
                  <Users className="size-4" strokeWidth={1.5} /> {experience.unit === "pareja" ? "Pensada para dos personas" : "Grupos pequeños, con reserva previa"}
                </li>
              </ul>
              <Link
                to="/contacto"
                search={{ experiencia: experience.slug }}
                className={experience.featured ? "btn mt-10 w-full bg-cream text-carbon hover:bg-terracotta hover:text-cream" : "btn mt-10 w-full bg-burgundy text-cream hover:bg-terracotta"}
              >
                {experience.cta}
              </Link>
              <p className="mt-4 text-xs leading-relaxed opacity-70">La reserva es una solicitud sujeta a confirmación de disponibilidad.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-carbon py-20 text-cream md:py-28">
        <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
          <h2 className="font-display text-4xl uppercase md:text-6xl">Otras experiencias</h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {others.map((e) => (
              <Link key={e.slug} to="/experiencias/$slug" params={{ slug: e.slug }} className="group relative block overflow-hidden">
                <img src={e.image} alt={e.imageAlt} loading="lazy" decoding="async" width={1536} height={1024} className="aspect-[4/3] w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110" />
                <span className="pointer-events-none absolute inset-0 bg-linear-to-t from-carbon/90 via-carbon/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-6">
                  <span className="block font-display text-3xl uppercase">{e.name}</span>
                  <span className="mt-2 block font-display text-xl text-linen">
                    {formatCLP(e.price)} <span className="font-sans text-xs uppercase tracking-[0.2em] text-cream/70">por {e.unit}</span>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
