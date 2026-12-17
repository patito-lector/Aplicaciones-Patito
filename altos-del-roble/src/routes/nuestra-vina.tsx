import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { PlaceSection } from "@/components/sections/PlaceSection";
import { ReserveCta } from "@/components/sections/ReserveCta";
import { VinaSection } from "@/components/sections/VinaSection";
import { PageHero } from "@/components/site/PageHero";
import { images } from "@/data/images";
import { milestones, pillars } from "@/data/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/nuestra-vina")({
  head: () => ({
    meta: seo("Nuestra Viña — Altos del Roble", "Historia y filosofía de Altos del Roble: 35 hectáreas de viñedos, doce años de historia y una forma pausada de hacer vino en el Valle de Colchagua."),
  }),
  component: NuestraVina,
});

function NuestraVina() {
  return (
    <>
      <PageHero
        image={images.panorama}
        imageAlt="Vista panorámica del valle y sus viñedos al amanecer"
        eyebrow="Historia y filosofía"
        title={["Nuestra", "viña."]}
        subtitle="Una casa pequeña, un viejo roble y la convicción de que el buen vino no se apura."
      />
      <VinaSection showLink={false} />

      <section className="bg-burgundy py-24 text-cream md:py-36">
        <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
          <p className="eyebrow text-linen">Filosofía</p>
          <SplitHeading lines={["Tres cosas", "en las que creemos."]} className="mt-6 text-[clamp(2.6rem,7vw,6rem)]" />
          <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-12">
            {pillars.map((pillar, i) => (
              <Reveal key={pillar.title} delay={i * 0.12} className="border-t border-cream/30 pt-8">
                <p className="font-display text-xl text-linen">0{i + 1}</p>
                <h3 className="mt-4 font-display text-4xl uppercase">{pillar.title}</h3>
                <p className="mt-4 text-sm leading-[1.9] text-cream/80">{pillar.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-background py-24 md:py-36">
        <div className="mx-auto grid max-w-[92rem] gap-12 px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-5">
            <p className="eyebrow text-terracotta">Doce años</p>
            <SplitHeading lines={["Una historia", "que recién", "comienza."]} className="mt-6 text-[clamp(2.6rem,6vw,5.5rem)] text-burgundy" />
          </div>
          <ol className="lg:col-span-6 lg:col-start-7">
            {milestones.map((m) => (
              <li key={m.year}>
                <Reveal className="grid grid-cols-[auto_minmax(0,1fr)] gap-6 border-t border-border py-8 md:gap-12">
                  <p className="font-display text-4xl text-terracotta md:text-5xl">{m.year}</p>
                  <div>
                    <h3 className="font-display text-2xl uppercase text-carbon md:text-3xl">{m.title}</h3>
                    <p className="mt-2 text-sm leading-[1.9] text-wood">{m.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <PlaceSection />
      <ReserveCta />
    </>
  );
}
