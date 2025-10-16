import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartCtx = createContext(null);
export const useCart = () => useContext(CartCtx);

export default function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem("cart") || "[]"));
  useEffect(() => localStorage.setItem("cart", JSON.stringify(items)), [items]);

  function add(product, qty = 1) {
    setItems(prev => {
      const i = prev.findIndex(p => p.productId === product.productId);
      if (i >= 0) {
        const copy = [...prev];
        copy[i] = { ...copy[i], qty: copy[i].qty + qty };
        return copy;
      }
      return [...prev, { ...product, qty }];
    });
  }
  const remove = (productId) => setItems(p => p.filter(i => i.productId !== productId));
  const update = (productId, qty) => setItems(p => p.map(i => i.productId === productId ? { ...i, qty: Math.max(1, qty) } : i));
  const clear = () => setItems([]);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = 0; 
  const total = subtotal + shipping;

  const value = useMemo(() => ({ items, add, remove, update, clear, subtotal, shipping, total }), [items, subtotal, shipping, total]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
