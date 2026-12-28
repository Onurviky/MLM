import bcrypt from "bcryptjs";
import { prisma } from "../db";

const DEFAULT_CATEGORIES = [
  { name: "Hoodies", slug: "hoodies" },
  { name: "Remeras", slug: "remeras" },
];

/** Productos iniciales: se crean ocultos y con precio 0 hasta que el admin defina el precio final. */
const INITIAL_PRODUCTS = [
  {
    name: "Rustic-Style T-Shirt",
    slug: "rustic-style-t-shirt",
    category: "remeras",
    sku: "RST",
    description: "Remera oversize negra estilo rústico.",
    images: ["/lookbook/p-rustic-front.webp"],
  },
  {
    name: "Classic T-Shirt",
    slug: "classic-t-shirt",
    category: "remeras",
    sku: "CTS",
    description: "Remera clásica negra con el logo MLM.",
    images: ["/lookbook/p-tee-front.webp"],
  },
  {
    name: "Classic Hoodie",
    slug: "classic-hoodie",
    category: "hoodies",
    sku: "CHD",
    description: "Hoodie clásico negro con el logo MLM bordado.",
    images: ["/lookbook/p-hoodie-front.webp", "/lookbook/p-hoodie-back.webp"],
  },
];
const INITIAL_SIZES = ["S", "M", "L", "XL"];

/**
 * Arranque en una base vacia (primer deploy):
 * - crea las categorias base si no hay ninguna
 * - crea los productos iniciales (ocultos) si la tienda no tiene ningun producto
 * - crea el usuario admin con ADMIN_EMAIL / ADMIN_PASSWORD si todavia no existe ningun admin
 * No toca nada si ya hay datos.
 */
export async function bootstrap() {
  if ((await prisma.category.count()) === 0) {
    await prisma.category.createMany({ data: DEFAULT_CATEGORIES });
    console.log("Categorias base creadas.");
  }

  if ((await prisma.product.count()) === 0) {
    for (const item of INITIAL_PRODUCTS) {
      const category = await prisma.category.findUnique({ where: { slug: item.category } });
      if (!category) continue;
      await prisma.product.create({
        data: {
          name: item.name,
          slug: item.slug,
          description: item.description,
          priceCents: 0,
          images: JSON.stringify(item.images),
          active: false,
          featured: false,
          categoryId: category.id,
          variants: {
            create: INITIAL_SIZES.map((size) => ({ size, color: "Negro", stock: 0, sku: `${item.sku}-NEG-${size}` })),
          },
        },
      });
    }
    console.log("Productos iniciales creados (ocultos, precio 0).");
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password && (await prisma.user.count({ where: { role: "ADMIN" } })) === 0) {
    if (password.length < 8) {
      console.warn("ADMIN_PASSWORD tiene que tener al menos 8 caracteres: no se creo el admin.");
      return;
    }
    await prisma.user.upsert({
      where: { email },
      update: { role: "ADMIN", passwordHash: await bcrypt.hash(password, 10) },
      create: { email, name: "Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 10) },
    });
    console.log(`Admin creado: ${email}. Ya podes borrar ADMIN_PASSWORD de las variables.`);
  }
}
