import { useEffect, useRef } from "react";
import cata from "@/assets/exp-cata-esencial.webp";
import { ensureGsap } from "@/components/motion/gsap";
import "./wine-bottle-intro.css";

/**
 * Four full-screen sections with a 3D wine bottle pinned over them. The WebGL
 * canvas sticks to the viewport while the four sections scroll past, then
 * leaves with the last one so the rest of the home page follows.
 * The DOM below only holds what must stay interactive or readable
 * (links, pills, solid headlines, screen-reader copy); the rest is drawn in WebGL.
 */
export function WineBottleIntro() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    void import("./helio").then(({ initHelio }) =>
      initHelio(el, { photo: cata, isCancelled: () => cancelled }).then((d: () => void) => {
        if (cancelled) d();
        else dispose = d;
      }),
    );
    // Scroll animations further down measure their positions from the page height:
    // re-measure them whenever the intro's height settles or changes.
    let refreshTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => ensureGsap().ScrollTrigger.refresh(), 150);
    });
    ro.observe(el);
    return () => {
      cancelled = true;
      ro.disconnect();
      window.clearTimeout(refreshTimer);
      dispose?.();
    };
  }, []);

  return (
    <section ref={root} className="hx" aria-label="Vinos tintos Altos del Roble">
      <div className="hx-stage">
        <canvas id="hx-gl" aria-hidden="true" />
        <div id="hx-veil" />
      </div>
      <div className="hx-front">
        <section className="hx-sec" id="hx-s0" aria-label="Solar y Tinto">
          <a className="hx-a" id="hx-logo" href="#/" aria-label="Altos del Roble, inicio">
            ALTOS DEL ROBLE
          </a>
          <nav aria-label="Principal">
            <a className="hx-a hx-nav" href="#/vinos" data-x="500">VINOS</a>
            <a className="hx-a hx-nav" href="#/nuestra-vina" data-x="585">NUESTRA VIÑA</a>
            <a className="hx-a hx-nav" href="#/experiencias" data-x="725">EXPERIENCIAS</a>
            <a className="hx-a hx-nav" href="#/contacto" data-x="868">CONTACTO</a>
          </nav>
          <a className="hx-pill hero-pill" id="hx-cart" href="#/experiencias"><span>RESERVAR</span></a>
          <a className="hx-pill hero-pill" id="hx-order0" href="#/vinos"><span>COMPRAR</span></a>
          <button id="hx-wordBtn" type="button" aria-label="Cambiar de vino" />
          <h1 className="hx-sr" id="hx-srWord">SOLAR</h1>
          <p className="hx-sr" id="hx-srCopy" />
        </section>
        <section className="hx-sec" id="hx-s1" aria-label="Sin prisa">
          <h2 className="hx-sr">Cada copa cuenta. Sin prisa.</h2>
          <p className="hx-sr">Uvas cosechadas a mano y guarda en roble francés. Un final largo que invita a la siguiente copa.</p>
          <div className="hx-a hx-solid" id="hx-slow" aria-hidden="true">SIN</div>
          <div className="hx-a hx-solid" id="hx-burn" aria-hidden="true">PRISA</div>
          <a className="hx-pill" id="hx-order1" href="#/vinos"><span>COMPRAR</span></a>
        </section>
        <section className="hx-sec" id="hx-s2" aria-label="Catas en la bodega">
          <h2 className="hx-sr">Catas entre barricas, en la bodega.</h2>
          <p className="hx-sr">Recorre la bodega y prueba cada añada. Te guiamos copa a copa, sin apuro.</p>
        </section>
        <section className="hx-sec" id="hx-s3" aria-label="Pura uva">
          <h2 className="hx-sr">Hecho sin atajos. Pura uva.</h2>
          <ul className="hx-sr">
            <li>Cosecha a mano: racimo por racimo, sin atajos.</li>
            <li>Guarda en barrica: roble francés que suma capas de sabor.</li>
            <li>Catas guiadas: visita la bodega y prueba cada añada.</li>
          </ul>
          <div className="hx-a hx-solid" id="hx-allgood" aria-hidden="true">PURA</div>
          <div className="hx-a hx-solid" id="hx-heat" aria-hidden="true">UVA</div>
          <a className="hx-pill" id="hx-order3" href="#/experiencias"><span>RESERVAR</span></a>
        </section>
      </div>
    </section>
  );
}
