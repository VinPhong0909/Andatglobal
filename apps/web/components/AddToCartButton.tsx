"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { addToCart } from "@/lib/cart";

type AddToCartButtonProps = {
  productId: string;
  quantity?: number;
  className?: string;
  label?: string;
};

export function AddToCartButton({
  productId,
  quantity = 1,
  className = "inline-flex items-center justify-center gap-2 rounded-full bg-leaf px-5 py-3 font-black text-white",
  label = "Thêm giỏ",
}: AddToCartButtonProps) {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addToCart(productId, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <button className={className} onClick={handleAdd} type="button">
      <ShoppingCart size={18} /> {added ? "� th�m" : label}
    </button>
  );
}
