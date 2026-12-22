import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/client';

const ShopContext = createContext();
export const MAX_QUANTITY = 10;

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

/** Cart holds only product ids and quantities. Prices always come from the server. */
export function ShopProvider({ children }) {
  const [products, setProducts] = useState(null);
  const [failed, setFailed] = useState(false);
  const [cart, setCart] = useState(() => read('apex_cart', {}));
  const [wishlist, setWishlist] = useState(() => read('apex_wishlist', []));
  const [cartOpen, setCartOpen] = useState(false);

  const loadProducts = () => {
    setFailed(false);
    return api.get('/api/shop/products').then((r) => setProducts(r.data)).catch(() => setFailed(true));
  };

  useEffect(() => { loadProducts(); }, []);
  useEffect(() => localStorage.setItem('apex_cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('apex_wishlist', JSON.stringify(wishlist)), [wishlist]);

  const value = useMemo(() => {
    const lines = (products || [])
      .filter((p) => cart[p.id] > 0)
      .map((p) => ({ product: p, quantity: Math.min(cart[p.id], MAX_QUANTITY) }));
    return {
      products, failed, loadProducts, lines, wishlist, cartOpen, setCartOpen,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      total: lines.reduce((n, l) => n + l.quantity * l.product.price, 0),
      setQuantity: (id, quantity) => setCart((c) => {
        const next = { ...c, [id]: Math.min(quantity, MAX_QUANTITY) };
        if (quantity < 1) delete next[id];
        return next;
      }),
      add: (id, quantity = 1) => {
        setCart((c) => ({ ...c, [id]: Math.min((c[id] || 0) + quantity, MAX_QUANTITY) }));
        setCartOpen(true);
      },
      clear: () => setCart({}),
      toggleWish: (id) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
    };
  }, [products, failed, cart, wishlist, cartOpen]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => useContext(ShopContext);
export const money = (n) => `$${Number(n).toFixed(2).replace(/\.00$/, '')}`;
