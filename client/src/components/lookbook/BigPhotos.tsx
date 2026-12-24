import { BIG_PHOTO } from "./data";

const PARTS = ["0%", "50%", "100%"];

/** Sector 4: una sola foto grande, partida en 3 columnas una al lado de la otra. */
export function BigPhotos() {
  return (
    <section aria-label="MLM" className="grid grid-cols-3 gap-1">
      {PARTS.map((pos, i) => (
        <div key={pos} className="aspect-[455/1360] overflow-hidden bg-surface">
          <img
            src={BIG_PHOTO}
            alt={i === 0 ? "Tres modelos con ropa MLM" : ""}
            aria-hidden={i === 0 ? undefined : true}
            loading="lazy"
            className="h-full w-full object-cover"
            style={{ objectPosition: `${pos} 50%` }}
          />
        </div>
      ))}
    </section>
  );
}
