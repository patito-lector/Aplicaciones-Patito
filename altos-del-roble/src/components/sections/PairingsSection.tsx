import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { Depth } from "@/components/motion/Depth";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { pairings } from "@/data/pairings";
import { cn } from "@/lib/utils";

export function PairingsSection() {
  return (
    <section className="bg-background py-24 md:py-40">
      <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
        <div className="max-w-3xl">
          <p className="eyebrow text-terracotta">Maridajes y gastronomía</p>
          <SplitHeading lines={["El placer", "de combinar."]} className="mt-6 text-[clamp(2.8rem,8vw,7rem)] text-burgundy" />
        </div>
        <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-3 md:gap-6">
          {pairings.map((p, i) => (
            <Depth key={p.wine} speed={[-6, 12, -2][i]} rotate={[-1.5, 1.5, -1][i]} className={cn(i === 1 && "md:mt-24", i === 2 && "md:mt-10")}>
            <Reveal variant="zoom" delay={i * 0.12}>
              <figure className="group relative overflow-hidden text-cream">
                <ParallaxImage src={p.image} alt={p.alt} className="aspect-[4/5]" strength={9} width={1152} height={1440} />
                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-carbon/90 via-carbon/10 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                  <p className="eyebrow text-linen">0{i + 1} · Maridaje</p>
                  <p className="mt-3 font-display text-3xl uppercase md:text-4xl">{p.wine}</p>
                  <p className="mt-2 font-display text-xl italic text-linen">+ {p.with.charAt(0).toLowerCase() + p.with.slice(1)}</p>
                </figcaption>
              </figure>
              <p className="mt-5 text-sm leading-relaxed text-wood">{p.text}</p>
            </Reveal>
            </Depth>
          ))}
        </div>
      </div>
    </section>
  );
}
