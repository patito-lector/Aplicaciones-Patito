import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/motion/Reveal";
import { PairingsSection } from "@/components/sections/PairingsSection";
import { WineGrid } from "@/components/sections/WinesSection";
import { PageHero } from "@/components/site/PageHero";
import { images } from "@/data/images";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/vinos/")({
  head: () => ({
    meta: seo("Vinos — Altos del Roble", "Catálogo de vinos de autor de Altos del Roble: Cabernet Sauvignon, Carménère, Merlot, Sauvignon Blanc, Rosé y Edición Especial, con precios en pesos chilenos."),
  }),
  component: Vinos,
});

function Vinos() {
  return (
    <>
      <PageHero
        image={images.sceneBodega}
        imageAlt="Cava de barricas de la viña"
        eyebrow="Catálogo completo"
        title={["Vinos con", "identidad propia."]}
        subtitle="Cada botella guarda la esencia de nuestra tierra."
      />
      <section className="bg-carbon py-20 text-cream md:py-32">
        <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
          <Reveal className="mb-14 grid gap-6 md:mb-20 md:grid-cols-2">
            <p className="font-display text-3xl italic leading-snug text-linen md:text-4xl">Seis vinos, cuatro líneas y una sola tierra.</p>
            <p className="text-sm leading-[1.9] text-cream/75">
              Elaboramos partidas pequeñas, cosechadas a mano y criadas con paciencia. Elige una botella para conocer sus notas de cata, su maridaje y su precio.
              Todos los valores están expresados en pesos chilenos (CLP).
            </p>
          </Reveal>
          <WineGrid />
        </div>
      </section>
      <PairingsSection />
    </>
  );
}
