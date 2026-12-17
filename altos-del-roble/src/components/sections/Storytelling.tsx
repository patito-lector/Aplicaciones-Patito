import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ensureGsap } from "@/components/motion/gsap";
import { images } from "@/data/images";
import { cn } from "@/lib/utils";

// "Del viñedo a la copa": four scenes pinned to the screen and driven by the scroll
// position, so the story plays forwards and backwards with the visitor.
const scenes = [
  {
    label: "El origen",
    title: ["Todo comienza", "en la tierra."],
    text: "Suelos antiguos, rocío de la mañana y parras que crecen sin apuro.",
    image: images.sceneOrigen,
    alt: "Racimo de uvas tintas con gotas de rocío colgando de la parra",
    clip: "none",
  },
  {
    label: "La cosecha",
    title: ["El tiempo, la paciencia", "y la tradición."],
    text: "Cada racimo se corta a mano, cuando la tarde dora las hileras.",
    image: images.sceneCosecha,
    alt: "Manos cosechando racimos de uva durante la vendimia",
    clip: "circle(0% at 50% 55%)",
  },
  {
    label: "El proceso",
    title: ["El carácter se construye", "con el tiempo."],
    text: "En el silencio de la cava, el roble y los meses hacen su trabajo.",
    image: images.sceneBodega,
    alt: "Pasillo de una cava con barricas de roble a ambos lados",
    clip: "inset(0% 0% 0% 100%)",
  },
  {
    label: "El momento",
    title: ["Y cada copa", "cuenta una historia."],
    text: "Lo que empezó en la tierra termina aquí: en la mesa, entre quienes comparten.",
    image: images.sceneCopa,
    alt: "Vino tinto sirviéndose en una copa de cristal sobre una mesa de madera",
    clip: "inset(100% 0% 0% 0%)",
  },
];

export function Storytelling() {
  const root = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const { gsap } = ensureGsap();
    const mm = gsap.matchMedia();

    mm.add(
      { desktop: "(min-width: 768px)", mobile: "(max-width: 767.98px)" },
      (context) => {
        const desktop = Boolean(context.conditions?.["desktop"]);
        // Lighter camera moves on phones.
        const zoom = desktop ? 1 : 0.55;
        const s = (i: number, rest = "") => `[data-scene="${i}"] ${rest}`.trim();
        const wordsIn = { yPercent: 0, duration: 0.26, stagger: 0.022, ease: "power2.out" };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: desktop ? 0.9 : 0.5,
            onUpdate: (self) => {
              const t = self.progress * 4.3;
              const index = t < 1.05 ? 0 : t < 2.08 ? 1 : t < 3.12 ? 2 : 3;
              setActive((prev) => (prev === index ? prev : index));
            },
          },
        });

        // Scene 1 — the camera moves in on the grapes.
        tl.fromTo(s(0, "[data-media]"), { scale: 1.02 }, { scale: 1 + 0.45 * zoom, duration: 1.3 }, 0);
        tl.fromTo(s(0, "[data-word]"), { yPercent: 115 }, wordsIn, 0.03);
        tl.to(s(0, "[data-copy]"), { autoAlpha: 0, yPercent: -25, duration: 0.24 }, 0.7);

        // Scene 2 — opens through a circular mask, then pans sideways across the rows.
        tl.fromTo(s(1), { clipPath: "circle(0% at 50% 55%)" }, { clipPath: "circle(125% at 50% 55%)", duration: 0.46, ease: "power1.inOut" }, 0.85);
        tl.fromTo(s(1, "[data-media]"), { xPercent: 5, scale: 1.22 }, { xPercent: -5, scale: 1.22, duration: 1.45 }, 0.85);
        if (!desktop) {
          tl.fromTo(s(1, "img"), { objectPosition: "22% 50%" }, { objectPosition: "78% 50%", duration: 1.45 }, 0.85);
        }
        tl.fromTo(s(1, "[data-copy]"), { xPercent: 5 }, { xPercent: -2, duration: 1.2 }, 0.9);
        tl.fromTo(s(1, "[data-word]"), { yPercent: 115 }, wordsIn, 1.16);
        tl.to(s(1, "[data-copy]"), { autoAlpha: 0, duration: 0.2 }, 1.78);

        // Scene 3 — a wipe from the right, then a slow walk down the cellar.
        tl.fromTo(s(2), { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.44, ease: "power1.inOut" }, 1.9);
        tl.fromTo(s(2, "[data-media]"), { scale: 1 }, { scale: 1 + 0.6 * zoom, duration: 1.45 }, 1.9);
        tl.fromTo(s(2, "[data-word]"), { yPercent: 115 }, wordsIn, 2.2);
        tl.to(s(2, "[data-copy]"), { autoAlpha: 0, yPercent: -25, duration: 0.2 }, 2.84);

        // Scene 4 — rises from below while the camera pulls back from the glass.
        tl.fromTo(s(3), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.44, ease: "power1.inOut" }, 2.95);
        tl.fromTo(s(3, "[data-media]"), { scale: 1 + 0.38 * zoom }, { scale: 1.02, duration: 1.25 }, 2.95);
        tl.fromTo(s(3, "[data-word]"), { yPercent: 115 }, wordsIn, 3.26);
        tl.fromTo(s(3, "[data-cta]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.22 }, 3.58);

        tl.fromTo("[data-rail-fill]", { scaleY: 0 }, { scaleY: 1, duration: 4.3 }, 0);
      },
      el,
    );

    return () => mm.revert();
  }, [reduced]);

  return (
    <section aria-label="Del viñedo a la copa" className="bg-carbon text-cream">
      <div className="mx-auto max-w-4xl px-6 pb-20 pt-24 text-center md:pb-28 md:pt-36">
        <p className="eyebrow text-terracotta">Una historia en cuatro momentos</p>
        <h2 className="mt-6 font-display text-[clamp(2.6rem,7vw,6rem)] uppercase">Del viñedo a la copa</h2>
        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-cream/70">Sigue bajando: cada movimiento avanza la historia, y puedes volver atrás cuando quieras.</p>
      </div>

      <div ref={root} className={cn("relative", !reduced && "h-[430vh] md:h-[520vh]")}>
        <div className={cn(!reduced && "sticky top-0 h-svh overflow-hidden")}>
          {scenes.map((scene, i) => (
            <article
              key={scene.label}
              data-scene={i}
              className={cn("overflow-hidden", reduced ? "relative h-[85svh]" : "absolute inset-0")}
              style={reduced ? undefined : { zIndex: i + 1, clipPath: scene.clip }}
            >
              <div data-media className="absolute inset-0 will-change-transform">
                <img
                  src={scene.image}
                  alt={scene.alt}
                  loading="lazy"
                  decoding="async"
                  width={1792}
                  height={1008}
                  className={cn("size-full object-cover", i === 0 && "animate-sway")}
                />
              </div>
              <div className="absolute inset-0 bg-linear-to-t from-carbon/90 via-carbon/25 to-carbon/45" />

              <div data-copy className="absolute inset-x-0 bottom-0 mx-auto max-w-[92rem] px-6 pb-24 lg:px-10 lg:pb-28">
                <p className="eyebrow flex items-center gap-4 text-linen">
                  <span className="text-terracotta">0{i + 1}</span>
                  <span className="h-px w-10 bg-cream/50" />
                  {scene.label}
                </p>
                <h3 aria-label={scene.title.join(" ")} className="mt-5 max-w-5xl font-display text-[clamp(2.3rem,7.4vw,7rem)] uppercase leading-[0.92]">
                  {scene.title.map((line) => (
                    <span key={line} aria-hidden="true" className="block">
                      {line.split(" ").map((word, wi) => (
                        <span key={`${word}-${wi}`} className="mr-[0.2em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0">
                          <span data-word className="inline-block will-change-transform">
                            {word}
                          </span>
                        </span>
                      ))}
                    </span>
                  ))}
                </h3>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-cream/80 md:text-base">{scene.text}</p>
                {i === scenes.length - 1 ? (
                  <div data-cta className="mt-8">
                    <Link to="/vinos" className="btn bg-cream text-carbon hover:bg-terracotta hover:text-cream">
                      Descubre nuestros vinos
                    </Link>
                  </div>
                ) : null}
              </div>
            </article>
          ))}

          {!reduced ? (
            <div aria-hidden="true" className="pointer-events-none absolute right-5 top-1/2 z-10 flex -translate-y-1/2 items-stretch gap-4 lg:right-10">
              <ol className="hidden flex-col justify-between gap-8 text-right md:flex">
                {scenes.map((scene, i) => (
                  <li
                    key={scene.label}
                    className={cn("text-[0.62rem] font-medium uppercase tracking-[0.3em] transition-opacity duration-500", active === i ? "opacity-100" : "opacity-35")}
                  >
                    {scene.label}
                  </li>
                ))}
              </ol>
              <div className="relative w-px bg-cream/25 max-md:h-28">
                <div data-rail-fill className="absolute inset-0 origin-top bg-terracotta" />
              </div>
              <p className="self-end font-display text-lg md:hidden">
                0{active + 1}
                <span className="text-cream/50"> / 04</span>
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
