export type CartItem = {
  productId: string;
  quantity: number;
};

export const CART_STORAGE_KEY = "andatglobal-cart";
export const CART_UPDATED_EVENT = "andatglobal-cart-updated";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed)
      ? parsed.filter((item) => item.productId && item.quantity > 0)
      : [];
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]) {
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT));
}

export function addToCart(productId: string, quantity = 1) {
  const items = readCart();
  const existing = items.find((item) => item.productId === productId);

  if (existing) {
    existing.quantity += quantity;
  } else {
    items.push({ productId, quantity });
  }

  writeCart(items);
}

export function updateCartItem(productId: string, quantity: number) {
  const items = readCart();

  if (quantity <= 0) {
    writeCart(items.filter((item) => item.productId !== productId));
    return;
  }

  const nextItems = items.map((item) =>
    item.productId === productId ? { ...item, quantity } : item,
  );
  writeCart(nextItems);
}

export function clearCart() {
  writeCart([]);
}

export function getCartCount(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
