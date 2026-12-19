import { useCallback, useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { gallery, type GalleryItem } from "@/data/gallery";
import { cn } from "@/lib/utils";

const spans: Record<GalleryItem["span"], string> = {
  normal: "",
  wide: "col-span-2",
  tall: "row-span-2",
  big: "col-span-2 row-span-2",
};

export function GalleryGrid() {
  const [index, setIndex] = useState<number | null>(null);
  const total = gallery.length;
  const current = index === null ? undefined : gallery[index];

  const step = useCallback((delta: number) => setIndex((i) => (i === null ? i : (i + delta + total) % total)), [total]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, step]);

  return (
    <>
      <ul className="grid grid-flow-dense auto-rows-[44vw] grid-cols-2 gap-3 md:auto-rows-[21vw] md:grid-cols-4 md:gap-5">
        {gallery.map((item, i) => (
          <li key={item.src} className={spans[item.span]}>
            <Reveal className="h-full" variant={(["zoom", "tilt", "mask", "zoom"] as const)[i % 4]} delay={(i % 4) * 0.06}>
              <button type="button" onClick={() => setIndex(i)} aria-label={`Ampliar fotografía: ${item.alt}`} className="group relative block size-full overflow-hidden bg-carbon text-left">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  width={1200}
                  height={900}
                  className="size-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110 group-focus-visible:scale-110"
                />
                <span className="pointer-events-none absolute inset-0 bg-linear-to-t from-carbon/75 via-transparent to-transparent opacity-70 transition-opacity duration-700 group-hover:opacity-100" />
                <span className="eyebrow pointer-events-none absolute bottom-4 left-4 text-cream">{item.category}</span>
              </button>
            </Reveal>
          </li>
        ))}
      </ul>

      <Dialog.Root open={index !== null} onOpenChange={(open) => !open && setIndex(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[70] bg-carbon/95 data-[state=open]:animate-fade-in" />
          <Dialog.Content
            data-lenis-prevent
            className="fixed inset-0 z-[71] grid grid-rows-[auto_minmax(0,1fr)_auto] text-cream focus:outline-hidden"
            aria-describedby={undefined}
          >
            <div className="flex items-center justify-between px-5 py-4 md:px-8">
              <p className="eyebrow">
                {index !== null ? String(index + 1).padStart(2, "0") : ""} / {total}
              </p>
              <Dialog.Close aria-label="Cerrar galería" className="flex size-12 items-center justify-center transition-colors hover:text-terracotta">
                <X className="size-7" strokeWidth={1.25} />
              </Dialog.Close>
            </div>

            <div className="relative flex min-h-0 items-center justify-center px-4 md:px-24">
              {current ? (
                <img key={current.src} src={current.src} alt={current.alt} className="max-h-full max-w-full animate-fade-in object-contain" style={{ animationDuration: "0.6s" }} />
              ) : null}
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Fotografía anterior"
                className="absolute left-2 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-carbon/60 transition-colors hover:bg-terracotta md:left-6"
              >
                <ChevronLeft className="size-6" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Fotografía siguiente"
                className="absolute right-2 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-carbon/60 transition-colors hover:bg-terracotta md:right-6"
              >
                <ChevronRight className="size-6" strokeWidth={1.5} />
              </button>
            </div>

            <div className="px-5 py-5 text-center md:px-8">
              <Dialog.Title className="font-display text-xl italic md:text-2xl">{current?.alt ?? "Galería"}</Dialog.Title>
              <p className="eyebrow mt-2 text-terracotta">{current?.category}</p>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
