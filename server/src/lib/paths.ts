import fs from "node:fs";
import path from "node:path";

// Carpeta de imagenes subidas desde el admin. En produccion apunta al volumen persistente (UPLOADS_DIR).
export const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR ?? path.join(process.cwd(), "uploads"));
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Build del cliente (Vite). Si existe, el server lo sirve junto con la API.
export const CLIENT_DIST = path.resolve(process.env.CLIENT_DIST ?? path.join(process.cwd(), "../client/dist"));
