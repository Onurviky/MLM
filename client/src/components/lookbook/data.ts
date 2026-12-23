// Contenido del lookbook de la Home.
// Para sumar fotos: copialas a client/public/lookbook/ y agregalas a la lista que corresponda.

const lb = (file: string) => `/lookbook/${file}`;

export type Garment = {
  id: string;
  name: string;
  tagline: string;
  /** Foto sin fondo del frente (PNG/WebP con transparencia). */
  front?: string;
  /** Foto sin fondo de la espalda. */
  back?: string;
  /** Fotos que se ven al entrar a la prenda. Se van sumando acá. */
  gallery: string[];
  /** Slug del producto en la tienda (/product/:slug), si ya está cargado. */
  productSlug?: string;
  /** Categoría del catálogo a la que se va si todavía no hay producto cargado. */
  category: string;
};

export const GARMENTS: Garment[] = [
  {
    id: "hoodie",
    category: "hoodies",
    name: "Hoodie MLM",
    tagline: "Emblema bordado al pecho, frase en la manga.",
    front: lb("hoodie-front.webp"),
    back: lb("hoodie-back.webp"),
    gallery: [lb("dsc06020.jpg"), lb("dsc06016.jpg"), lb("dsc06017.jpg"), lb("dsc06014.jpg"), lb("dsc05968.jpg")],
  },
  {
    id: "tee-smiley",
    category: "remeras",
    name: "Remera Smiley",
    tagline: "Oversize, estampa grande en la espalda.",
    back: lb("tee-back.webp"),
    gallery: [lb("dsc05997.jpg"), lb("dsc05998.jpg"), lb("dsc05999.jpg"), lb("dsc06000.jpg"), lb("dsc06001.jpg")],
  },
  {
    id: "tee-03",
    category: "remeras",
    name: "Remera 03",
    tagline: "Estampa en la espalda.",
    gallery: [lb("dsc06016.jpg"), lb("dsc06014.jpg")],
  },
];

export const BANNER_PHOTOS = ["dsc05966.jpg", "dsc05970.jpg", "dsc05978.jpg", "dsc05984.jpg", "dsc05990.jpg"].map(lb);

/** Sector 2: collage de 4 fotos de modelos con los buzos. Dejá null donde todavía no hay foto. */
export const MODEL_PHOTOS: Array<{ src: string | null; caption: string }> = [
  { src: null, caption: "Hoodie MLM" },
  { src: null, caption: "Hoodie MLM" },
  { src: null, caption: "Hoodie MLM" },
  { src: null, caption: "Hoodie MLM" },
];

export const BIG_PHOTOS = ["dsc05997.jpg", "dsc06014.jpg", "dsc06020.jpg"].map(lb);

/** Perchero: cada pieza recortada de rack.jpg, con su posición en % sobre la foto. */
export type RackPiece = {
  garmentId: string;
  side: "Frente" | "Espalda";
  img: string;
  box: { left: number; top: number; width: number; height: number };
};

export const RACK_PHOTO = lb("rack.jpg");

export const RACK_PIECES: RackPiece[] = [
  {
    garmentId: "hoodie",
    side: "Espalda",
    img: lb("hoodie-back.webp"),
    box: { left: 6.635, top: 15.829, width: 31.848, height: 52.227 },
  },
  {
    garmentId: "tee-smiley",
    side: "Espalda",
    img: lb("tee-back.webp"),
    box: { left: 33.46, top: 18.389, width: 32.512, height: 47.014 },
  },
  {
    garmentId: "hoodie",
    side: "Frente",
    img: lb("hoodie-front.webp"),
    box: { left: 64.739, top: 15.829, width: 29.668, height: 54.313 },
  },
];

/** A dónde lleva una prenda: su producto si está cargado, si no el catálogo filtrado por categoría. */
export function garmentHref(g: Garment) {
  return g.productSlug ? `/product/${g.productSlug}` : `/productos?category=${g.category}`;
}
