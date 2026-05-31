import { create } from 'zustand';
import { CartItem } from '@workspace/api-client-react';

interface SpiderStore {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
}

export const useSpiderStore = create<SpiderStore>((set) => ({
  cart: [],
  addToCart: (item) => set((state) => {
    const existing = state.cart.find((i) => i.productId === item.productId);
    if (existing) {
      return {
        cart: state.cart.map((i) => i.productId === item.productId ? { ...i, quantity: i.quantity + item.quantity } : i)
      };
    }
    return { cart: [...state.cart, item] };
  }),
  removeFromCart: (id) => set((state) => ({
    cart: state.cart.filter((i) => i.id !== id)
  })),
  updateQuantity: (id, quantity) => set((state) => ({
    cart: state.cart.map((i) => i.id === id ? { ...i, quantity } : i)
  })),
  clearCart: () => set({ cart: [] }),
}));
