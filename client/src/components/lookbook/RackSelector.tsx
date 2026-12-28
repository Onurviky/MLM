import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Images } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GARMENTS, RACK_ORDER, garmentHref, type Garment } from "./data";

const RACK = RACK_ORDER.map((id) => GARMENTS.find((g) => g.id === id)!).filter(Boolean);

/** Centro y ancho (en % del perchero) de cada prenda colgada. El buzo es más ancho por las mangas. */
const SLOTS = [
  { center: 22.5, width: 31 },
  { center: 52, width: 25.5 },
  { center: 79.5, width: 25.5 },
];
/** Grosor de la prenda en px: capas apiladas entre el frente y la espalda. */
const THICKNESS = 18;
const SLICES = 8;

/** Percha. En los buzos la capucha tapa los hombros, así que solo se ve el gancho. */
function Hanger({ hookOnly }: { hookOnly: boolean }) {
  return (
    <svg viewBox="0 -3 120 53" className="absolute left-1/2 top-0 h-[16%] -translate-x-1/2 overflow-visible" aria-hidden="true">
      {/* gancho */}
      <path d="M60 22 V14 a7 7 0 1 0 -7 -7" fill="none" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" />
      {/* hombros */}
      {hookOnly ? (
        <path d="M60 20 V48" stroke="#1a1a1a" strokeWidth="3" />
      ) : (
        <path d="M60 24 L16 46 Q12 49 17 49 H103 Q108 49 104 46 Z" fill="none" stroke="#141414" strokeWidth="6" strokeLinejoin="round" />
      )}
    </svg>
  );
}

/** Una prenda con volumen: cara de frente, cara de espalda y capas oscuras en el medio que le dan grosor. */
function Garment3D({ garment }: { garment: Garment }) {
  const front = garment.front ?? garment.back!;
  const back = garment.back ?? garment.front!;
  const face = "absolute inset-0 h-full w-full object-contain object-top";

  return (
    <div className="absolute inset-x-0 bottom-0 top-[11%] [transform-style:preserve-3d]">
      {Array.from({ length: SLICES }, (_, i) => {
        const z = -THICKNESS / 2 + ((i + 1) * THICKNESS) / (SLICES + 1);
        // Cada mitad usa la silueta de la cara que tiene más cerca, así ninguna asoma por detrás de la otra.
        const nearFront = z > 0;
        return (
          <img
            key={i}
            src={nearFront ? front : back}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={face}
            style={{
              transform: nearFront ? `translateZ(${z}px)` : `rotateY(180deg) translateZ(${-z}px)`,
              filter: "brightness(0.45)",
            }}
          />
        );
      })}
      <img
        src={front}
        alt={`${garment.name}, frente`}
        draggable={false}
        className={`${face} [backface-visibility:hidden]`}
        style={{ transform: `translateZ(${THICKNESS / 2}px)` }}
      />
      <img
        src={back}
        alt={`${garment.name}, espalda`}
        draggable={false}
        className={`${face} [backface-visibility:hidden]`}
        style={{ transform: `rotateY(180deg) translateZ(${THICKNESS / 2}px)` }}
      />
    </div>
  );
}

/**
 * Sector 3: perchero en 3D. Las prendas se balancean colgadas; la que está bajo el mouse
 * se adelanta y gira para mostrar frente y espalda. Click: va al producto.
 */
export function RackSelector({ onOpen }: { onOpen: (g: Garment) => void }) {
  const navigate = useNavigate();
  const [active, setActiveState] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const pointerType = useRef<string>("mouse");

  const setActive = (i: number | null) => {
    setActiveState(i);
    if (i !== null) setLast(i);
  };

  const shown = active ?? last;
  const garment = RACK[shown];

  function onMove(e: MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width;
    const fy = (e.clientY - r.top) / r.height;
    setTilt({ x: (fy - 0.5) * -6, y: (fx - 0.5) * 18 });
  }

  function onGarmentClick(i: number) {
    // En pantallas táctiles el primer toque elige la prenda; el segundo entra al producto.
    if (pointerType.current !== "mouse" && active !== i) {
      setActive(i);
      return;
    }
    navigate(garmentHref(RACK[i]));
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="mb-12 text-center">
        <p className="text-xs uppercase tracking-widest3 text-ink-dim">Colección</p>
        <h2 className="mt-3 font-heading text-5xl tracking-wide text-ink">DROP 1</h2>
      </div>
      <div className="grid items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
      <div
        className="[perspective:1600px]"
        onMouseMove={onMove}
        onMouseLeave={() => {
          setTilt({ x: 0, y: 0 });
          setActive(null);
        }}
      >
        <div
          className="relative aspect-[3/2] w-full transition-transform duration-500 ease-out [transform-style:preserve-3d]"
          style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        >
          {/* sombra en el piso */}
          <div className="absolute bottom-[1%] left-[8%] right-[8%] h-[6%] rounded-[50%] bg-black/10 blur-xl" />
          {/* perchero: caño curvado en las esquinas y patas */}
          <div className="absolute bottom-[4%] left-[4%] right-[4%] top-[8%] rounded-t-[26px] border-x-[7px] border-t-[7px] border-[#151515]" />
          <div className="absolute bottom-[4%] left-[0.5%] h-[7px] w-[8%] rounded-full bg-[#151515]" />
          <div className="absolute bottom-[4%] right-[0.5%] h-[7px] w-[8%] rounded-full bg-[#151515]" />

          {RACK.map((g, i) => {
            const isActive = active === i;
            const dimmed = active !== null && !isActive;
            const wrapper: CSSProperties = {
              left: `${SLOTS[i].center - SLOTS[i].width / 2}%`,
              width: `${SLOTS[i].width}%`,
              top: "6.5%",
              height: "80%",
              transformStyle: "preserve-3d",
              zIndex: isActive ? 3 : 1,
            };
            return (
              <div
                key={g.id}
                role="link"
                tabIndex={-1}
                aria-label={`Ver ${g.name}`}
                className="absolute cursor-pointer"
                style={wrapper}
                onPointerDown={(e: PointerEvent) => (pointerType.current = e.pointerType)}
                onPointerEnter={(e: PointerEvent) => {
                  pointerType.current = e.pointerType;
                  if (e.pointerType === "mouse") setActive(i);
                }}
                onClick={() => onGarmentClick(i)}
              >
                <div
                  className="absolute inset-0 transition-[transform,opacity] duration-700 ease-editorial [transform-style:preserve-3d]"
                  style={{
                    transform: isActive ? "translateZ(90px) scale(1.06)" : "translateZ(0) scale(1)",
                    opacity: dimmed ? 0.35 : 1,
                  }}
                >
                  <div
                    className={`absolute inset-0 origin-top [transform-style:preserve-3d] ${
                      isActive ? "animate-rack-spin" : "animate-rack-sway"
                    }`}
                    style={{ animationDelay: isActive ? "0s" : `${-i * 2.1}s` }}
                  >
                    <Hanger hookOnly={g.category === "hoodies"} />
                    <div
                      className="absolute inset-0 [transform-style:preserve-3d]"
                      style={{ transform: g.hero === "back" ? "rotateY(180deg)" : undefined }}
                    >
                      <Garment3D garment={g} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h3 key={garment.id} className="animate-fade-up font-heading text-6xl leading-none tracking-wide text-ink">
          {garment.name}
        </h3>
        <p className="mt-6 max-w-sm text-sm text-ink-muted">{garment.tagline}</p>
        <p className="mt-2 text-xs text-ink-dim">Pasá el mouse por una prenda para verla girar.</p>

        <div className="mt-8 flex gap-2">
          {RACK.map((g, i) => (
            <button
              key={g.id}
              type="button"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => navigate(garmentHref(g))}
              aria-label={`Ir a ${g.name}`}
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
      </div>
    </section>
  );
}
