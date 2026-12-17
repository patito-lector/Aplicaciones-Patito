import { brand } from "@/data/site";

/** Hand-drawn style reference map. It is illustrative: the place is fictional. */
export function IllustrativeMap({ className }: { className?: string }) {
  return (
    <figure className={className}>
      <svg viewBox="0 0 640 440" role="img" aria-label="Mapa ilustrativo de la ubicación ficticia de la viña en el Valle de Colchagua" className="w-full bg-linen text-wood">
        <rect x="14" y="14" width="612" height="412" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        {/* contour lines */}
        <g fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.28">
          <path d="M40 330c80-40 150-20 220-50s130-80 340-70" />
          <path d="M40 360c90-40 160-15 240-45s140-70 320-62" />
          <path d="M40 390c100-36 180-10 260-36s150-56 300-52" />
          <path d="M60 120c70 10 110 50 190 44s120-60 200-50" />
          <path d="M60 150c70 12 120 46 200 40s110-50 180-44" />
        </g>
        {/* Andes */}
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M430 150l40-70 28 40 34-62 44 92" />
          <path d="M470 80l8 22 12-8M532 58l10 26 12-10" opacity="0.6" />
          <path d="M400 190l36-52 30 38 26-30 40 44" opacity="0.6" />
        </g>
        {/* river */}
        <path d="M600 210c-70 10-120 40-190 44s-110 40-170 52-120 4-200 44" fill="none" stroke="var(--color-olive)" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        {/* road */}
        <path d="M40 250c90-10 150 6 210 10s90-30 150-40 110 0 200-30" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="7 7" />
        {/* vineyard rows */}
        <g stroke="var(--color-olive)" strokeWidth="1.3" opacity="0.75">
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${250 + i * 12} 196l-22 44`} />
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <path key={`b${i}`} d={`M${150 + i * 12} 286l-18 38`} />
          ))}
        </g>
        {/* pin */}
        <g transform="translate(330 200)">
          <circle r="26" fill="var(--color-burgundy)" opacity="0.12" />
          <circle r="7" fill="var(--color-burgundy)" />
          <circle r="2.4" fill="var(--color-cream)" />
        </g>
        <g fontFamily="var(--font-display)" fill="currentColor">
          <text x="350" y="188" fontSize="24" fontStyle="italic" fill="var(--color-burgundy)">
            {brand.name}
          </text>
          <text x="60" y="80" fontSize="30" letterSpacing="3">
            VALLE DE COLCHAGUA
          </text>
        </g>
        <g fontFamily="var(--font-sans)" fontSize="9" letterSpacing="2.4" fill="currentColor" opacity="0.8">
          <text x="60" y="100">REGIÓN DE O'HIGGINS · CHILE</text>
          <text x="440" y="46">CORDILLERA DE LOS ANDES</text>
          <text x="52" y="240">← HACIA LA COSTA</text>
          <text x="470" y="250">RÍO</text>
        </g>
        {/* compass */}
        <g transform="translate(580 380)" stroke="currentColor" fill="none" strokeWidth="1">
          <circle r="18" />
          <path d="M0 14V-14M-5-6l5-8 5 8" />
          <text x="-4" y="-22" fontFamily="var(--font-sans)" fontSize="9" fill="currentColor" stroke="none">
            N
          </text>
        </g>
      </svg>
      <figcaption className="mt-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
        Mapa ilustrativo · Ubicación referencial y ficticia, no corresponde a un establecimiento real.
      </figcaption>
    </figure>
  );
}
