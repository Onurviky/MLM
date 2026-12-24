import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Images } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GARMENTS, RACK_ORDER, garmentHref, type Garment } from "./data";

const RACK = RACK_ORDER.map((id) => GARMENTS.find((g) => g.id === id)!).filter(Boolean);

/** Posición horizontal (centro, en %) de cada prenda colgada. */
const SLOTS = [22, 50, 78];
/** Grosor de la prenda en px: capas apiladas entre el frente y la espalda. */
const THICKNESS = 14;
const SLICES = 7;

function Hanger() {
  return (
    <svg viewBox="0 0 120 50" className="absolute left-1/2 top-0 h-[9%] -translate-x-1/2 overflow-visible" aria-hidden="true">
      {/* gancho */}
      <path d="M60 22 V14 a7 7 0 1 0 -7 -7" fill="none" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" />
      {/* hombros */}
      <path d="M60 22 L10 46 Q6 48 10 49 H110 Q114 48 110 46 Z" fill="#141414" />
    </svg>
  );
}

/** Una prenda con volumen: cara de frente, cara de espalda y capas oscuras en el medio que le dan grosor. */
function Garment3D({ garment }: { garment: Garment }) {
  const front = garment.front ?? garment.back!;
  const back = garment.back ?? garment.front!;
  const face = "absolute inset-0 h-full w-full object-contain object-top";

  return (
    <div className="absolute inset-x-0 bottom-0 top-[7%] [transform-style:preserve-3d]">
      {Array.from({ length: SLICES }, (_, i) => {
        const z = -THICKNESS / 2 + ((i + 1) * THICKNESS) / (SLICES + 1);
        // Todas las capas usan la silueta del frente: si la foto de la espalda es más larga, no asoma por abajo.
        return (
          <img
            key={i}
            src={front}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={face}
            style={{ transform: `translateZ(${z}px)`, filter: "brightness(0.25)" }}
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
          className="relative aspect-[4/3] w-full transition-transform duration-500 ease-out [transform-style:preserve-3d]"
          style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        >
          {/* perchero */}
          <div className="absolute left-[5%] right-[5%] top-[8%] h-[7px] rounded-full bg-[#151515]" />
          <div className="absolute bottom-[6%] left-[5%] top-[8%] w-[7px] rounded-full bg-[#151515]" />
          <div className="absolute bottom-[6%] right-[5%] top-[8%] w-[7px] rounded-full bg-[#151515]" />
          <div className="absolute bottom-[6%] left-[1%] h-[7px] w-[9%] rounded-full bg-[#151515]" />
          <div className="absolute bottom-[6%] right-[1%] h-[7px] w-[9%] rounded-full bg-[#151515]" />
          {/* sombra en el piso */}
          <div className="absolute bottom-[3%] left-[8%] right-[8%] h-[5%] rounded-[50%] bg-black/10 blur-xl" />

          {RACK.map((g, i) => {
            const isActive = active === i;
            const dimmed = active !== null && !isActive;
            const wrapper: CSSProperties = {
              left: `${SLOTS[i] - 14}%`,
              width: "28%",
              top: "4%",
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
                    <Hanger />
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
