import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Images } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GARMENTS, RACK_PHOTO, RACK_PIECES, garmentHref, type Garment } from "./data";

/** Carga cada recorte en un canvas para saber, pixel a pixel, qué prenda está bajo el mouse. */
function useAlphaMaps() {
  const maps = useRef<Array<ImageData | null>>(RACK_PIECES.map(() => null));
  useEffect(() => {
    RACK_PIECES.forEach((p, i) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        maps.current[i] = ctx.getImageData(0, 0, c.width, c.height);
      };
      img.src = p.img;
    });
  }, []);
  return maps;
}

function garmentOf(i: number) {
  return GARMENTS.find((g) => g.id === RACK_PIECES[i].garmentId)!;
}

/**
 * Sector 3: el perchero. Se inclina con el mouse; la prenda que está debajo se adelanta
 * y el resto queda velado. Click en una prenda: va a su producto.
 */
export function RackSelector({ onOpen }: { onOpen: (g: Garment) => void }) {
  const navigate = useNavigate();
  const [hovered, setHoveredState] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  const setHovered = (i: number | null) => {
    setHoveredState(i);
    if (i !== null) setLast(i);
  };
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const alphaMaps = useAlphaMaps();

  const shown = hovered ?? last;
  const piece = RACK_PIECES[shown];
  const garment = garmentOf(shown);

  function pieceAt(fx: number, fy: number): number | null {
    // de adelante hacia atrás
    for (let i = RACK_PIECES.length - 1; i >= 0; i--) {
      const { box } = RACK_PIECES[i];
      const lx = (fx * 100 - box.left) / box.width;
      const ly = (fy * 100 - box.top) / box.height;
      if (lx < 0 || lx > 1 || ly < 0 || ly > 1) continue;
      const map = alphaMaps.current[i];
      if (!map) return i; // todavía cargando: alcanza con el rectángulo
      const px = Math.min(map.width - 1, Math.floor(lx * map.width));
      const py = Math.min(map.height - 1, Math.floor(ly * map.height));
      if (map.data[(py * map.width + px) * 4 + 3] > 60) return i;
    }
    return null;
  }

  function onMove(e: MouseEvent) {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return;
    const fx = (e.clientX - r.left) / r.width;
    const fy = (e.clientY - r.top) / r.height;
    setTilt({ x: (fy - 0.5) * -6, y: (fx - 0.5) * 10 });
    setHovered(pieceAt(fx, fy));
  }

  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-[1.4fr_1fr]">
      <div className="[perspective:1400px]">
        <div
          ref={stageRef}
          onMouseMove={onMove}
          onMouseLeave={() => {
            setTilt({ x: 0, y: 0 });
            setHovered(null);
          }}
          onClick={() => hovered !== null && navigate(garmentHref(garmentOf(hovered)))}
          className="relative aspect-square w-full transition-transform duration-300 ease-out [transform-style:preserve-3d]"
          style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`, cursor: hovered !== null ? "pointer" : "default" }}
        >
          <img src={RACK_PHOTO} alt="Perchero con las prendas MLM" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
          {/* velo blanco sobre el resto del perchero cuando hay una prenda elegida */}
          <div
            className="pointer-events-none absolute inset-0 bg-bg/70 transition-opacity duration-500"
            style={{ opacity: hovered !== null ? 1 : 0 }}
          />

          {RACK_PIECES.map((p, i) => {
            const isActive = i === hovered;
            return (
              <div
                key={i}
                className="pointer-events-none absolute"
                style={{
                  left: `${p.box.left}%`,
                  top: `${p.box.top}%`,
                  width: `${p.box.width}%`,
                  height: `${p.box.height}%`,
                  transformStyle: "preserve-3d",
                  zIndex: isActive ? 2 : 1,
                }}
              >
                <img
                  src={p.img}
                  alt=""
                  className="h-full w-full transition-[transform,filter,opacity] duration-500 ease-editorial"
                  style={{
                    transform: isActive ? "translateZ(60px) scale(1.05)" : "translateZ(0) scale(1)",
                    filter: isActive ? "drop-shadow(0 26px 26px rgba(0,0,0,0.3))" : "none",
                    opacity: isActive ? 1 : 0,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <p className="text-xs uppercase tracking-widest3 text-ink-dim">El perchero</p>
        <h2 key={garment.id} className="mt-3 animate-fade-up font-heading text-6xl leading-none tracking-wide text-ink">
          {garment.name}
        </h2>
        <p className="mt-2 text-xs uppercase tracking-widest2 text-ink-muted">{piece.side}</p>
        <p className="mt-6 max-w-sm text-sm text-ink-muted">{garment.tagline}</p>

        <div className="mt-8 flex gap-2">
          {RACK_PIECES.map((_, i) => (
            <button
              key={i}
              type="button"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              onClick={() => navigate(garmentHref(garmentOf(i)))}
              aria-label={`Ir a ${garmentOf(i).name}`}
              className={`h-10 min-w-10 border px-3 text-xs uppercase tracking-widest2 transition-colors ${
                i === shown ? "border-ink bg-ink text-bg" : "border-border-strong text-ink-muted hover:text-ink"
              }`}
            >
              0{i + 1}
            </button>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={() => navigate(garmentHref(garment))}>
            Ver producto
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="secondary" onClick={() => onOpen(garment)}>
            <Images className="h-4 w-4" />
            Fotos
          </Button>
        </div>
      </div>
    </section>
  );
}
