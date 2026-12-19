import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { experiences, type Experience } from "@/data/experiences";
import { formatCLP } from "@/lib/format";
import { cn } from "@/lib/utils";

function ExperienceRow({ experience, index, compact }: { experience: Experience; index: number; compact: boolean }) {
  const flipped = index % 2 === 1;
  const includes = compact ? experience.includes.slice(0, 3) : experience.includes;
  const hidden = experience.includes.length - includes.length;
  const featured = experience.featured;

  return (
    <article className="grid items-center lg:grid-cols-12">
      <Reveal variant={flipped ? "right" : "left"} className={cn("relative lg:col-span-8 lg:row-start-1", flipped ? "lg:col-start-5" : "lg:col-start-1")}>
        <ParallaxImage src={experience.image} alt={experience.imageAlt} className="aspect-[4/3] lg:aspect-[16/10]" strength={8} width={1536} height={1024} />
        <span aria-hidden="true" className={cn("absolute top-4 font-display text-7xl leading-none text-cream/90 md:top-6 md:text-9xl", flipped ? "right-5 md:right-8" : "left-5 md:left-8")}>
          {experience.number}
        </span>
      </Reveal>

      <Reveal
        delay={0.15}
        className={cn(
          "relative z-10 mx-4 -mt-16 p-7 shadow-[0_30px_60px_-30px_oklch(0.255_0.006_85_/_0.45)] sm:mx-10 md:p-10 lg:col-span-5 lg:row-start-1 lg:mx-0 lg:mt-0",
          flipped ? "lg:col-start-1" : "lg:col-start-8",
          featured ? "bg-burgundy text-cream" : "bg-cream text-carbon",
        )}
      >
        {featured ? <p className="eyebrow mb-5 inline-block border border-cream/50 px-3 py-2 text-linen">La más exclusiva</p> : null}
        <p className={cn("eyebrow", featured ? "text-linen" : "text-terracotta")}>Experiencia {experience.number}</p>
        <h3 className="mt-3 font-display text-4xl uppercase md:text-5xl">{experience.name}</h3>

        <div className={cn("mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-y py-5", featured ? "border-cream/25" : "border-border")}>
          <p>
            <span className="block font-display text-4xl md:text-[2.75rem]">{formatCLP(experience.price)}</span>
            <span className={cn("eyebrow mt-1 block", featured ? "text-cream/70" : "text-muted-foreground")}>por {experience.unit}</span>
          </p>
          <p className="eyebrow flex items-center gap-2">
            <Clock className="size-4" strokeWidth={1.5} />
            {experience.duration}
          </p>
        </div>

        <ul className={cn("mt-6 space-y-2 text-sm leading-relaxed", featured ? "text-cream/85" : "text-wood")}>
          {includes.map((line) => (
            <li key={line} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
              <span aria-hidden="true" className={featured ? "text-linen" : "text-terracotta"}>
                —
              </span>
              {line}
            </li>
          ))}
          {hidden > 0 ? <li className="pl-7 italic opacity-70">y {hidden} más…</li> : null}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link
            to="/contacto"
            search={{ experiencia: experience.slug }}
            className={cn("btn", featured ? "bg-cream text-carbon hover:bg-terracotta hover:text-cream" : "bg-burgundy text-cream hover:bg-terracotta")}
          >
            {experience.cta}
          </Link>
          <Link to="/experiencias/$slug" params={{ slug: experience.slug }} className="link-line eyebrow pb-1">
            Ver detalle
          </Link>
        </div>
      </Reveal>
    </article>
  );
}

export function ExperienceRows({ compact = false }: { compact?: boolean }) {
  return (
    <div className="space-y-20 md:space-y-32">
      {experiences.map((experience, i) => (
        <ExperienceRow key={experience.slug} experience={experience} index={i} compact={compact} />
      ))}
    </div>
  );
}

export function ExperiencesShowcase() {
  return (
    <section className="bg-linen py-24 md:py-40">
      <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <p className="eyebrow text-terracotta">Experiencias y catas</p>
            <SplitHeading lines={["Vive el vino", "más allá de la copa."]} className="mt-6 text-[clamp(2.6rem,7.6vw,7rem)] text-burgundy" />
          </div>
          <Reveal className="max-w-sm">
            <p className="text-base leading-[1.9] text-wood">Descubre nuestros viñedos, conoce el proceso y disfruta experiencias diseñadas para recordar.</p>
            <Link to="/experiencias" className="link-line eyebrow mt-6 inline-block bg-[length:100%_1px] pb-2 text-burgundy">
              Comparar experiencias →
            </Link>
          </Reveal>
        </div>
        <div className="mt-16 md:mt-28">
          <ExperienceRows compact />
        </div>
      </div>
    </section>
  );
}
