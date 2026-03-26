"use client";

import React, { createContext, useCallback, useContext, useState } from "react";

export type CartItem = {
  label: string;
  image: string;
  size: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  addToCart: (label: string, image: string, size: string, quantity?: number) => void;
  removeItem: (index: number) => void;
  clearCart: () => void;
  totalCount: number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addToCart = useCallback(
    (label: string, image: string, size: string, quantity = 1) => {
      setItems((prev) => {
        const i = prev.findIndex(
          (x) => x.label === label && x.size === size
        );
        if (i >= 0) {
          const next = [...prev];
          next[i] = {
            ...next[i],
            quantity: next[i].quantity + quantity,
          };
          return next;
        }
        return [...prev, { label, image, size, quantity }];
      });
    },
    []
  );

  const removeItem = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalCount = items.reduce((n, x) => n + x.quantity, 0);

  const value: CartContextValue = {
    items,
    addToCart,
    removeItem,
    clearCart,
    totalCount,
  };

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
