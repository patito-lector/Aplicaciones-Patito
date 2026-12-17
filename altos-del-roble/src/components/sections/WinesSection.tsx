import { Link } from "@tanstack/react-router";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { wines } from "@/data/wines";
import { WineCard } from "./WineCard";

export function WineGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
      {wines.map((wine, i) => (
        <Reveal key={wine.slug} delay={(i % 3) * 0.1} className={i % 3 === 1 ? "lg:mt-16" : undefined}>
          <WineCard wine={wine} />
        </Reveal>
      ))}
    </div>
  );
}

export function WinesSection() {
  return (
    <section className="bg-carbon py-24 text-cream md:py-40">
      <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <p className="eyebrow text-terracotta">Nuestros vinos</p>
            <SplitHeading lines={["Vinos con", "identidad propia."]} className="mt-6 text-[clamp(2.8rem,8vw,7rem)]" />
          </div>
          <Reveal className="max-w-sm">
            <p className="font-display text-2xl italic text-linen">Cada botella guarda la esencia de nuestra tierra.</p>
            <Link to="/vinos" className="link-line eyebrow mt-6 inline-block bg-[length:100%_1px] pb-2">
              Ver catálogo completo →
            </Link>
          </Reveal>
        </div>
        <div className="mt-16 md:mt-24">
          <WineGrid />
        </div>
      </div>
    </section>
  );
}
