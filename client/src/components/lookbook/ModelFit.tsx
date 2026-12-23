import { MODEL_PHOTOS } from "./data";

/** Sector 2: collage de 4 fotos de modelos con los buzos, pegadas una al lado de la otra. */
export function ModelFit() {
  return (
    <section aria-label="Cómo queda" className="grid grid-cols-2 md:grid-cols-4">
      {MODEL_PHOTOS.map((p, i) => (
        <figure key={i} className="group relative aspect-[3/4] overflow-hidden bg-surface">
          {p.src ? (
            <img
              src={p.src}
              alt={`Modelo con ${p.caption}`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center border border-dashed border-border-strong text-[11px] uppercase tracking-widest2 text-ink-dim">
              Foto modelo {i + 1}
            </div>
          )}
        </figure>
      ))}
    </section>
  );
}
