import type { Request, Response } from "express";
import { sendContactEmail } from "../lib/mailer";
import { ApiError } from "../utils/ApiError";
import { contactSchema } from "../validation";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recentByIp = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (recentByIp.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    recentByIp.set(ip, recent);
    return true;
  }
  recent.push(now);
  recentByIp.set(ip, recent);
  return false;
}

export async function sendContact(req: Request, res: Response) {
  const input = contactSchema.parse(req.body);

  if (isRateLimited(req.ip ?? "unknown")) {
    throw new ApiError(429, "Enviaste varios mensajes seguidos. Proba de nuevo en unos minutos");
  }

  try {
    await sendContactEmail(input);
  } catch (error) {
    console.error("Error enviando email de contacto:", error);
    throw new ApiError(502, "No pudimos enviar tu mensaje. Escribinos a mlmclothess@gmail.com");
  }

  res.json({ message: "Mensaje enviado" });
}
