import bcrypt from "bcryptjs";
import { prisma } from "../db";

const DEFAULT_CATEGORIES = [
  { name: "Hoodies", slug: "hoodies" },
  { name: "Remeras", slug: "remeras" },
  { name: "Pantalones", slug: "pantalones" },
  { name: "Accesorios", slug: "accesorios" },
];

/**
 * Arranque en una base vacia (primer deploy):
 * - crea las categorias base si no hay ninguna
 * - crea el usuario admin con ADMIN_EMAIL / ADMIN_PASSWORD si todavia no existe ningun admin
 * No toca nada si ya hay datos.
 */
export async function bootstrap() {
  if ((await prisma.category.count()) === 0) {
    await prisma.category.createMany({ data: DEFAULT_CATEGORIES });
    console.log("Categorias base creadas.");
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
