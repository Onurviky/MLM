import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { api, ApiClientError } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { readGuestCart, writeGuestCart } from "@/lib/guestCart";
import type { Cart } from "@/types";

/** Completa el carrito guardado en el navegador con los datos de cada producto (precio, foto, stock). */
function previewGuestCart() {
  return api.post<Cart>("/cart/preview", { items: readGuestCart() });
}

/**
 * Carrito actual. Con sesion iniciada viene de la cuenta; sin sesion, del navegador.
 * Sin sesion, el id de cada item es el id del talle.
 */
export function useCart(_enabled?: boolean) {
  const { user, loading } = useAuth();
  return useQuery({
    queryKey: ["cart", user ? user.id : "guest"],
    queryFn: () => (user ? api.get<Cart>("/cart") : previewGuestCart()),
    enabled: !loading,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { push } = useToast();

  return useMutation({
    mutationFn: async (input: { variantId: string; quantity: number }) => {
      if (user) return api.post<{ items: Cart["items"] }>("/cart", input);

      const items = readGuestCart();
      const current = items.find((i) => i.variantId === input.variantId);
      const before = current?.quantity ?? 0;
      const preview = await api.post<Cart>("/cart/preview", {
        items: [{ variantId: input.variantId, quantity: Math.min(before + input.quantity, 20) }],
      });
      const line = preview.items[0];
      if (!line) throw new ApiClientError(400, "Ese talle no tiene stock");
      if (line.quantity <= before) throw new ApiClientError(400, `Solo quedan ${line.variant.stock} unidades disponibles`);

      writeGuestCart(
        current
          ? items.map((i) => (i.variantId === input.variantId ? { ...i, quantity: line.quantity } : i))
          : [{ variantId: input.variantId, quantity: line.quantity }, ...items],
      );
      return { items: (await previewGuestCart()).items };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: (error: unknown) => {
      const message = error instanceof ApiClientError ? error.message : "No se pudo agregar al carrito";
      push(message, "error");
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { push } = useToast();

  return useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: string; quantity: number }) => {
      if (user) return api.patch<{ items: Cart["items"] }>(`/cart/${itemId}`, { quantity });
      writeGuestCart(readGuestCart().map((i) => (i.variantId === itemId ? { ...i, quantity } : i)));
      return { items: (await previewGuestCart()).items };
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
    onError: (error: unknown) => {
      const message = error instanceof ApiClientError ? error.message : "No se pudo actualizar la cantidad";
      push(message, "error");
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (itemId: string) => {
      if (user) return api.delete<{ items: Cart["items"] }>(`/cart/${itemId}`);
      writeGuestCart(readGuestCart().filter((i) => i.variantId !== itemId));
      return { items: (await previewGuestCart()).items };
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });
}
