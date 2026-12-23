import { BANNER_PHOTOS } from "./data";

/** Banner: las 5 fotos en fila, desplazándose en horizontal sin fin, con MLM al frente. */
export function LookbookBanner() {
  const loop = [...BANNER_PHOTOS, ...BANNER_PHOTOS];
  return (
    <section aria-label="MLM" className="group relative overflow-hidden border-b border-border">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {loop.map((src, i) => (
          <div key={i} className="aspect-[2/3] w-[62vw] shrink-0 overflow-hidden sm:w-[36vw] lg:w-[22vw]" aria-hidden={i >= BANNER_PHOTOS.length}>
            <img
              src={src}
              alt={i < BANNER_PHOTOS.length ? "Perchero MLM en el estudio" : ""}
              loading={i < 5 ? "eager" : "lazy"}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>

      {/* MLM al frente, con el slogan abajo */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center text-center">
        <h1 className="animate-fade-up select-none font-display text-[5.5rem] leading-none text-ink sm:text-[8rem] md:text-[10rem]">MLM</h1>
        <p className="animate-fade-up mt-4 text-xs font-medium uppercase tracking-widest3 text-ink [animation-delay:150ms] sm:text-sm">
          Mindset · Loyalty · Motivation
        </p>
      </div>
    </section>
  );
}
