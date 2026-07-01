"use client";

import { useEffect, useState } from "react";
import { CART_UPDATED_EVENT, getCartCount, readCart } from "@/lib/cart";

export function CartCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const sync = () => setCount(getCartCount(readCart()));

    sync();
    window.addEventListener(CART_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-leaf px-1 text-xs font-black text-white">
      {count}
    </span>
  );
}
