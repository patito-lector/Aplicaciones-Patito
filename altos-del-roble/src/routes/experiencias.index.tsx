import { createFileRoute, Link } from "@tanstack/react-router";
import { Reveal } from "@/components/motion/Reveal";
import { ExperienceRows } from "@/components/sections/ExperiencesShowcase";
import { ReserveCta } from "@/components/sections/ReserveCta";
import { PageHero } from "@/components/site/PageHero";
import { experiences } from "@/data/experiences";
import { images } from "@/data/images";
import { formatCLP } from "@/lib/format";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/experiencias/")({
  head: () => ({
    meta: seo("Experiencias y catas — Altos del Roble", "Cata Esencial, Experiencia Gran Reserva, Picnic entre Viñedos y Cata Privada Premium. Compara precios en pesos chilenos y solicita tu reserva."),
  }),
  component: Experiencias,
});

function Experiencias() {
  return (
    <>
      <PageHero
        image={images.expCataEsencial}
        imageAlt="Tres copas de vino sobre una mesa rústica frente a los viñedos"
        eyebrow="Experiencias y catas"
        title={["Vive el vino", "más allá de la copa."]}
        subtitle="Descubre nuestros viñedos, conoce el proceso y disfruta experiencias diseñadas para recordar."
      />

      <section className="bg-background py-20 md:py-28">
        <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
          <Reveal>
            <p className="eyebrow text-terracotta">Compara y elige</p>
            <h2 className="mt-5 font-display text-4xl uppercase text-burgundy md:text-6xl">Cuatro formas de vivir la viña</h2>
          </Reveal>
          <ul className="mt-12 border-t border-border">
            {experiences.map((exp) => (
              <li key={exp.slug}>
                <Reveal className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 border-b border-border py-6 md:grid-cols-[4rem_minmax(0,1.4fr)_minmax(0,1fr)_auto_auto] md:gap-x-10">
                  <span className="hidden font-display text-2xl text-terracotta md:block">{exp.number}</span>
                  <div className="min-w-0">
                    <Link to="/experiencias/$slug" params={{ slug: exp.slug }} className="link-line font-display text-2xl uppercase text-carbon md:text-3xl">
                      {exp.name}
                    </Link>
                    <p className="mt-1 text-sm text-muted-foreground md:hidden">{exp.duration}</p>
                  </div>
                  <span className="eyebrow hidden text-muted-foreground md:block">{exp.duration}</span>
                  <p className="text-right">
                    <span className="block font-display text-2xl text-burgundy md:text-3xl">{formatCLP(exp.price)}</span>
                    <span className="eyebrow text-muted-foreground">por {exp.unit}</span>
                  </p>
                  <Link to="/contacto" search={{ experiencia: exp.slug }} className="btn col-span-2 mt-2 bg-burgundy text-cream hover:bg-terracotta md:col-span-1 md:mt-0" aria-label={`Reservar ${exp.name}`}>
                    Reservar
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-linen py-20 md:py-32">
        <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
          <ExperienceRows />
        </div>
      </section>
      <ReserveCta />
    </>
  );
}
