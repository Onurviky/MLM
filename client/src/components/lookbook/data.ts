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
  /** Qué lado se muestra primero (las remeras se distinguen por la estampa de la espalda). */
  hero?: "front" | "back";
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
    name: "Classic Hoodie",
    tagline: "Emblema bordado al pecho, frase en la manga.",
    front: lb("p-hoodie-front-v2.webp"),
    back: lb("p-hoodie-back-v2.webp"),
    gallery: [
      lb("dsc05729.jpg"),
      lb("dsc05731.jpg"),
      lb("dsc05891.jpg"),
      lb("dsc05893.jpg"),
      lb("dsc05669.jpg"),
      lb("dsc05933.jpg"),
      lb("dsc06020.jpg"),
    ],
  },
  {
    id: "tee-smiley",
    category: "remeras",
    name: "Classic T-Shirt",
    tagline: "Oversize, logo al pecho y estampa grande en la espalda.",
    front: lb("p-classic-front-v2.webp"),
    back: lb("p-classic-back-v2.webp"),
    hero: "back",
    gallery: [lb("dsc05720.jpg"), lb("dsc05783.jpg"), lb("dsc05787.jpg"), lb("dsc05790.jpg")],
  },
  {
    id: "tee-03",
    category: "remeras",
    name: "Rustic-Style T-Shirt",
    tagline: "Oversize, lisa adelante, estampa en la espalda.",
    front: lb("p-rustic-front-v2.webp"),
    back: lb("p-rustic-back-v2.webp"),
    hero: "back",
    gallery: [
      lb("dsc05715.jpg"),
      lb("dsc05744.jpg"),
      lb("dsc05748.jpg"),
      lb("dsc05849.jpg"),
      lb("dsc05853.jpg"),
      lb("dsc05997.jpg"),
      lb("dsc06000.jpg"),
    ],
  },
];

export const BANNER_PHOTOS = ["dsc05966.jpg", "dsc05970.jpg", "dsc05978.jpg", "dsc05984.jpg", "dsc05990.jpg"].map(lb);

/** Sector 2: collage de 4 fotos de modelos con los buzos. Dejá null donde todavía no hay foto. */
export const MODEL_PHOTOS: Array<{ src: string | null; caption: string }> = [
  { src: lb("dsc05787.jpg"), caption: "Classic T-Shirt" },
  { src: lb("dsc05674.jpg"), caption: "Classic Hoodie" },
  { src: lb("dsc05538.jpg"), caption: "remeras MLM" },
  { src: lb("dsc05933.jpg"), caption: "Classic Hoodie" },
];

/** Sector 4: una sola foto partida en 3 columnas. */
export const BIG_PHOTO = lb("dsc05625-split.jpg");

/** Perchero 3D: el orden de las prendas colgadas, de izquierda a derecha. */
export const RACK_ORDER = ["hoodie", "tee-smiley", "tee-03"];

/** A dónde lleva una prenda: su producto si está cargado, si no el catálogo filtrado por categoría. */
export function garmentHref(g: Garment) {
  return g.productSlug ? `/product/${g.productSlug}` : `/productos?category=${g.category}`;
}
