import type { Request, Response } from "express";
import { prisma } from "../db";
import { ApiError } from "../utils/ApiError";
import { z } from "zod";
import { cartAddSchema, cartUpdateSchema } from "../validation";

const guestItemsSchema = z.object({
  items: z
    .array(z.object({ variantId: z.string().min(1), quantity: z.coerce.number().int().min(1).max(20) }))
    .max(50),
});

function serializeCartItem(item: {
  id: string;
  quantity: number;
  variant: {
    id: string;
    size: string;
    color: string;
    stock: number;
    product: { id: string; name: string; slug: string; priceCents: number; images: string };
  };
}) {
  return {
    id: item.id,
    quantity: item.quantity,
    variant: {
      id: item.variant.id,
      size: item.variant.size,
      color: item.variant.color,
      stock: item.variant.stock,
    },
    product: {
      id: item.variant.product.id,
      name: item.variant.product.name,
      slug: item.variant.product.slug,
      priceCents: item.variant.product.priceCents,
      image: (JSON.parse(item.variant.product.images) as string[])[0],
    },
  };
}

async function getCartWithDetails(userId: string) {
  return prisma.cartItem.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { variant: { include: { product: true } } },
  });
}

export async function getCart(req: Request, res: Response) {
  const items = await getCartWithDetails(req.user!.userId);
  const serialized = items.map(serializeCartItem);
  const subtotalCents = serialized.reduce((sum, i) => sum + i.product.priceCents * i.quantity, 0);
  res.json({ items: serialized, subtotalCents });
}

export async function addToCart(req: Request, res: Response) {
  const input = cartAddSchema.parse(req.body);
  const userId = req.user!.userId;

  const variant = await prisma.productVariant.findUnique({ where: { id: input.variantId } });
  if (!variant) {
    throw new ApiError(404, "Variante no encontrada");
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_variantId: { userId, variantId: input.variantId } },
  });

  const desiredQuantity = (existing?.quantity ?? 0) + input.quantity;
  if (desiredQuantity > variant.stock) {
    throw new ApiError(400, `Solo quedan ${variant.stock} unidades disponibles`);
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: desiredQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { userId, variantId: input.variantId, quantity: input.quantity },
    });
  }

  const items = await getCartWithDetails(userId);
  res.status(201).json({ items: items.map(serializeCartItem) });
}

export async function updateCartItem(req: Request, res: Response) {
  const input = cartUpdateSchema.parse(req.body);
  const userId = req.user!.userId;
  const { itemId } = req.params;

  const item = await prisma.cartItem.findUnique({ where: { id: itemId }, include: { variant: true } });
  if (!item || item.userId !== userId) {
    throw new ApiError(404, "Item no encontrado");
  }
  if (input.quantity > item.variant.stock) {
    throw new ApiError(400, `Solo quedan ${item.variant.stock} unidades disponibles`);
  }

  await prisma.cartItem.update({ where: { id: itemId }, data: { quantity: input.quantity } });
  const items = await getCartWithDetails(userId);
  res.json({ items: items.map(serializeCartItem) });
}

export async function removeCartItem(req: Request, res: Response) {
  const userId = req.user!.userId;
  const { itemId } = req.params;

  const item = await prisma.cartItem.findUnique({ where: { id: itemId } });
  if (!item || item.userId !== userId) {
    throw new ApiError(404, "Item no encontrado");
  }

  await prisma.cartItem.delete({ where: { id: itemId } });
  const items = await getCartWithDetails(userId);
  res.json({ items: items.map(serializeCartItem) });
}

/**
 * Carrito de alguien sin cuenta: el navegador guarda los talles y cantidades, y aca se completan con los datos
 * del producto. Descarta productos ocultos o borrados y ajusta la cantidad al stock disponible.
 */
export async function previewCart(req: Request, res: Response) {
  const { items } = guestItemsSchema.parse(req.body);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: items.map((i) => i.variantId) }, product: { active: true } },
    include: { product: true },
  });
  const serialized = items.flatMap((item) => {
    const variant = variants.find((v) => v.id === item.variantId);
    if (!variant || variant.stock <= 0) return [];
    const quantity = Math.min(item.quantity, variant.stock);
    return [serializeCartItem({ id: variant.id, quantity, variant })];
  });
  const subtotalCents = serialized.reduce((sum, i) => sum + i.product.priceCents * i.quantity, 0);
  res.json({ items: serialized, subtotalCents });
}

/** Al iniciar sesion o registrarse, suma al carrito de la cuenta lo que se habia agregado sin cuenta. */
export async function mergeCart(req: Request, res: Response) {
  const { items } = guestItemsSchema.parse(req.body);
  const userId = req.user!.userId;
  for (const item of items) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: item.variantId },
      include: { product: { select: { active: true } } },
    });
    if (!variant || !variant.product.active || variant.stock <= 0) continue;
    const existing = await prisma.cartItem.findUnique({
      where: { userId_variantId: { userId, variantId: item.variantId } },
    });
    const quantity = Math.min((existing?.quantity ?? 0) + item.quantity, variant.stock, 20);
    if (existing) {
      await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity } });
    } else {
      await prisma.cartItem.create({ data: { userId, variantId: item.variantId, quantity } });
    }
  }
  const all = await getCartWithDetails(userId);
  res.json({ items: all.map(serializeCartItem) });
}
