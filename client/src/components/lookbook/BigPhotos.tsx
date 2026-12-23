import { BIG_PHOTOS } from "./data";

/** Sector 4: 3 fotos grandes y fijas, una al lado de la otra. */
export function BigPhotos() {
  return (
    <section className="grid grid-cols-1 gap-1 md:grid-cols-3">
      {BIG_PHOTOS.map((src, i) => (
        <div key={src} className="h-[85vh] overflow-hidden md:h-[90vh]">
          <img src={src} alt={`MLM, foto ${i + 1}`} loading="lazy" className="h-full w-full object-cover" />
        </div>
      ))}
    </section>
  );
}
