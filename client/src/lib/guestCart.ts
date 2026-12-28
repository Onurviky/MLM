/** Carrito de quien todavia no inicio sesion: se guarda en este navegador hasta que entra o se registra. */
export type GuestCartItem = { variantId: string; quantity: number };

const KEY = "mlm-guest-cart";

export function readGuestCart(): GuestCartItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (i): i is GuestCartItem => typeof i?.variantId === "string" && Number.isInteger(i?.quantity) && i.quantity > 0,
    );
  } catch {
    return [];
  }
}

export function writeGuestCart(items: GuestCartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items.slice(0, 50)));
}

export function clearGuestCart() {
  localStorage.removeItem(KEY);
}
