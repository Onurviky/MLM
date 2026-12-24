import crypto from "node:crypto";
import type { Request, Response } from "express";
import { prisma } from "../db";
import { ApiError } from "../utils/ApiError";

// Los links generados desde el admin duran 24 h (el de "olvide mi contrasena" dura 1 h).
const ADMIN_RESET_TTL_MS = 24 * 60 * 60 * 1000;

export async function adminListUsers(req: Request, res: Response) {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const users = await prisma.user.findMany({
    where: q ? { OR: [{ email: { contains: q } }, { name: { contains: q } }] } : undefined,
    select: { id: true, email: true, name: true, role: true, createdAt: true, _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  res.json({
    items: users.map(({ _count, ...u }) => ({ ...u, ordersCount: _count.orders })),
  });
}

export async function adminCreateResetLink(req: Request, res: Response) {
  const { id } = req.params;
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new ApiError(404, "Usuario no encontrado");
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + ADMIN_RESET_TTL_MS);
  await prisma.user.update({ where: { id }, data: { resetToken, resetTokenExpiresAt: expiresAt } });

  const clientUrl = process.env.CLIENT_URL ?? "http://localhost:5173";
  res.json({ url: `${clientUrl}/reset-password?token=${resetToken}`, expiresAt });
}
