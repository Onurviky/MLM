import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Garment } from "./data";

export function GalleryModal({ garment, onClose }: { garment: Garment | null; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const photos = garment?.gallery ?? [];

  useEffect(() => setIndex(0), [garment?.id]);

  useEffect(() => {
    if (!garment) return;
    const total = garment.gallery.length;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % total);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + total) % total);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [garment, onClose]);

  if (!garment) return null;

  const go = (d: number) => setIndex((i) => (i + d + photos.length) % photos.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Fotos de ${garment.name}`}
      className="fixed inset-0 z-50 flex flex-col bg-bg/95 backdrop-blur-sm animate-fade-up"
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-6 py-4" onClick={(e) => e.stopPropagation()}>
        <div>
          <p className="font-heading text-2xl tracking-wide text-ink">{garment.name}</p>
          <p className="text-xs uppercase tracking-widest2 text-ink-dim">
            {index + 1} / {photos.length}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {garment.productSlug && (
            <Link
              to={`/product/${garment.productSlug}`}
              className="border border-ink bg-ink px-4 py-2 text-xs uppercase tracking-widest2 text-bg transition-colors hover:bg-ink/85"
            >
              Comprar
            </Link>
          )}
          <button onClick={onClose} aria-label="Cerrar" className="p-2 text-ink-muted transition-colors hover:text-ink">
            <X className="h-6 w-6" strokeWidth={1.25} />
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-14" onClick={(e) => e.stopPropagation()}>
        <img key={photos[index]} src={photos[index]} alt={`${garment.name}, foto ${index + 1}`} className="max-h-full max-w-full object-contain animate-fade-up" />
        {photos.length > 1 && (
          <>
            <button onClick={() => go(-1)} aria-label="Foto anterior" className="absolute left-2 p-3 text-ink-muted transition-colors hover:text-ink">
              <ChevronLeft className="h-8 w-8" strokeWidth={1} />
            </button>
            <button onClick={() => go(1)} aria-label="Foto siguiente" className="absolute right-2 p-3 text-ink-muted transition-colors hover:text-ink">
              <ChevronRight className="h-8 w-8" strokeWidth={1} />
            </button>
          </>
        )}
      </div>

      <div className="flex justify-center gap-2 overflow-x-auto px-6 py-4 scrollbar-none" onClick={(e) => e.stopPropagation()}>
        {photos.map((src, i) => (
          <button
            key={src}
            onClick={() => setIndex(i)}
            aria-label={`Ver foto ${i + 1}`}
            className={`h-16 w-12 shrink-0 overflow-hidden border transition-opacity ${i === index ? "border-ink opacity-100" : "border-transparent opacity-50 hover:opacity-80"}`}
          >
            <img src={src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
