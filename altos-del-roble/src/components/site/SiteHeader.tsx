import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { brand, contact, navigation } from "@/data/site";
import { cn } from "@/lib/utils";
import { OakMark } from "./OakMark";

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // The bar slides away while reading down the page and returns on the way up.
  const [hidden, setHidden] = useState(false);
  const [intro, setIntro] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 48);
      // On the home page the 3D intro carries its own navigation: the bar waits until it has scrolled past.
      const inIntro = pathname === "/" && y < window.innerHeight * 3.6;
      setIntro(inIntro);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 640);
        lastY = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = scrolled && !open;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow,padding,transform] duration-700 focus-within:translate-y-0",
          (hidden || intro) && !open ? "-translate-y-full" : "translate-y-0",
          solid ? "bg-cream/95 py-3 text-carbon shadow-[0_1px_0_0_var(--color-border)] backdrop-blur-md" : "bg-transparent py-5 text-cream",
        )}
      >
        <div className="mx-auto grid max-w-[92rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-6 px-5 md:grid-cols-[auto_minmax(0,1fr)] md:justify-items-end lg:px-10">
          <Link to="/" className="flex min-w-0 items-center gap-3" aria-label={`${brand.name}, inicio`}>
            <OakMark className="size-9 shrink-0" />
            <span className="truncate font-display text-xl uppercase tracking-[0.18em] sm:text-[1.35rem] md:overflow-visible">{brand.name}</span>
          </Link>

          <div className="flex items-center gap-6">
            <nav aria-label="Principal" className="hidden items-center gap-5 xl:flex 2xl:gap-8">
              {navigation.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  activeOptions={{ exact: item.to === "/" }}
                  activeProps={{ className: "bg-[length:100%_1px]" }}
                  className="link-line whitespace-nowrap pb-1 text-[0.66rem] font-medium uppercase tracking-[0.2em]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <Link
              to="/contacto"
              className={cn(
                "btn hidden whitespace-nowrap px-5 md:inline-flex",
                solid ? "bg-burgundy text-cream hover:bg-terracotta" : "border border-cream/70 text-cream hover:bg-cream hover:text-carbon",
              )}
            >
              Reservar experiencia
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              className="flex size-12 shrink-0 items-center justify-center xl:hidden"
            >
              {open ? <X className="size-7" strokeWidth={1.25} /> : <Menu className="size-7" strokeWidth={1.25} />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-movil"
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        className={cn(
          "fixed inset-0 z-40 flex flex-col overflow-y-auto bg-burgundy-deep px-6 pb-10 pt-28 text-cream transition-[opacity,visibility] duration-500 xl:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav aria-label="Menú móvil" className="flex flex-1 flex-col justify-center gap-1">
          {navigation.map((item, i) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-baseline gap-4 border-b border-cream/15 py-4 font-display text-4xl uppercase transition-[opacity,transform] duration-700 sm:text-5xl",
                open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
              )}
              style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
            >
              <span className="font-sans text-xs tracking-[0.3em] text-terracotta">0{i + 1}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-10 flex flex-col gap-6">
          <Link to="/contacto" className="btn bg-cream text-carbon">
            Reservar experiencia
          </Link>
          <p className="text-center text-xs tracking-[0.18em] text-cream/70">
            {contact.phone} · {contact.instagram}
          </p>
        </div>
      </div>
    </>
  );
}
