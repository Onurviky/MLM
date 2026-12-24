import { useState } from "react";
import { Images, RotateCw } from "lucide-react";
import { GARMENTS, type Garment } from "./data";

function MissingPhoto({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center border border-dashed border-border-strong text-center text-[11px] uppercase tracking-widest2 text-ink-dim">
      {label}
      <br />
      próximamente
    </div>
  );
}

function FloatingCard({ garment, delay, onOpen }: { garment: Garment; delay: number; onOpen: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const both = Boolean(garment.front && garment.back);
  const backFirst = both && garment.hero === "back";
  const front = backFirst ? garment.back : (garment.front ?? garment.back);
  const back = both ? (backFirst ? garment.front : garment.back) : undefined;
  const firstLabel = backFirst ? "espalda" : "frente";
  const secondLabel = backFirst ? "Frente" : "Espalda";
  const canFlip = Boolean(back);

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={onOpen}
        onMouseEnter={() => canFlip && setFlipped(true)}
        onMouseLeave={() => setFlipped(false)}
        aria-label={`Ver fotos de ${garment.name}`}
        className="group relative block w-full max-w-[320px] [perspective:1200px]"
      >
        <div className="animate-float" style={{ animationDelay: `${delay}ms` }}>
          <div
            className="relative aspect-[3/4] w-full transition-transform duration-700 ease-editorial [transform-style:preserve-3d]"
            style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
          >
            <div className="absolute inset-0 flex items-center justify-center [backface-visibility:hidden]">
              {front ? (
                <img src={front} alt={`${garment.name}, ${firstLabel}`} className="max-h-full max-w-full object-contain drop-shadow-[0_24px_28px_rgba(0,0,0,0.22)]" />
              ) : (
                <MissingPhoto label="Foto sin fondo" />
              )}
            </div>
            {back && (
              <div className="absolute inset-0 flex items-center justify-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <img src={back} alt={`${garment.name}, ${secondLabel.toLowerCase()}`} className="max-h-full max-w-full object-contain drop-shadow-[0_24px_28px_rgba(0,0,0,0.22)]" />
              </div>
            )}
          </div>
        </div>
        {/* sombra en el piso, se achica cuando la prenda sube */}
        <div className="mx-auto mt-4 h-3 w-2/3 animate-float-shadow rounded-[50%] bg-ink/15 blur-md" style={{ animationDelay: `${delay}ms` }} />
      </button>

      <div className="mt-6 text-center">
        <h3 className="font-heading text-3xl tracking-wide text-ink">{garment.name}</h3>
        <p className="mt-1 text-sm text-ink-muted">{garment.tagline}</p>
        <div className="mt-4 flex items-center justify-center gap-5 text-xs uppercase tracking-widest2">
          {canFlip && (
            <button type="button" onClick={() => setFlipped((f) => !f)} className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-ink">
              <RotateCw className="h-3.5 w-3.5" />
              {flipped ? (backFirst ? "Espalda" : "Frente") : secondLabel}
            </button>
          )}
          <button type="button" onClick={onOpen} className="inline-flex items-center gap-1.5 text-ink transition-colors hover:text-accent">
            <Images className="h-3.5 w-3.5" />
            Ver fotos ({garment.gallery.length})
          </button>
        </div>
      </div>
    </div>
  );
}

/** Sector 1: las 3 prendas flotando. Al pasar el mouse giran y muestran la espalda; al entrar se ven todas sus fotos. */
export function FloatingGarments({ onOpen }: { onOpen: (g: Garment) => void }) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="mb-16 text-center">
        <p className="text-xs uppercase tracking-widest3 text-ink-dim">Colección</p>
        <h2 className="mt-3 font-heading text-5xl tracking-wide text-ink">Las piezas</h2>
      </div>
      <div className="grid gap-16 sm:grid-cols-2 lg:grid-cols-3">
        {GARMENTS.map((g, i) => (
          <FloatingCard key={g.id} garment={g} delay={i * 700} onOpen={() => onOpen(g)} />
        ))}
      </div>
    </section>
  );
}
