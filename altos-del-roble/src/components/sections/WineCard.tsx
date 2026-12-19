import type { PointerEvent } from "react";
import { Link } from "@tanstack/react-router";
import type { Wine } from "@/data/wines";
import { formatCLP } from "@/lib/format";

// With a mouse, the card leans towards the pointer and a soft light follows it.
function tilt(e: PointerEvent<HTMLAnchorElement>) {
  if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  el.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
  el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
  el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
}
function untilt(e: PointerEvent<HTMLAnchorElement>) {
  e.currentTarget.style.transform = "";
}

/** Bottle tile: the price is always visible; hovering zooms in and unveils the notes. */
export function WineCard({ wine }: { wine: Wine }) {
  return (
    <Link
      to="/vinos/$slug"
      params={{ slug: wine.slug }}
      onPointerMove={tilt}
      onPointerLeave={untilt}
      className="group relative block overflow-hidden bg-carbon text-cream transition-transform duration-300 ease-out will-change-transform"
      aria-label={`${wine.name}, ${formatCLP(wine.price)}. Ver detalles`}>
      <div className="aspect-[3/4] overflow-hidden">
        <img
          src={wine.image}
          alt={`Botella de ${wine.name}`}
          loading="lazy"
          decoding="async"
          width={1104}
          height={1472}
          className="size-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.14] group-focus-visible:scale-[1.14]"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-carbon via-carbon/20 to-carbon/30 transition-opacity duration-700 group-hover:opacity-95" />
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [background:radial-gradient(circle_at_var(--gx,50%)_var(--gy,30%),rgb(255_240_225/0.22),transparent_55%)] group-hover:opacity-100" />

      <span className="absolute left-5 top-5 font-display text-2xl text-cream/90">{wine.number}</span>
      <span className="eyebrow absolute right-5 top-6 text-cream/80">{wine.year}</span>

      <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
        <p className="eyebrow text-terracotta">{wine.variety}</p>
        <h3 className="mt-2 font-display text-2xl leading-tight md:text-[1.75rem]">{wine.name.replace("Altos del Roble ", "")}</h3>
        <p className="mt-3 font-display text-2xl text-linen">{formatCLP(wine.price)}</p>
        <div className="grid transition-[grid-template-rows,opacity] duration-700 ease-out [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:grid-rows-[1fr] [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:grid-rows-[1fr] [@media(hover:hover)]:group-focus-visible:opacity-100">
          <div className="overflow-hidden">
            <p className="pt-3 text-sm leading-relaxed text-cream/80">{wine.notes}</p>
            <span className="eyebrow mt-5 inline-flex items-center gap-3 border-b border-cream/60 pb-2">Ver detalles →</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
