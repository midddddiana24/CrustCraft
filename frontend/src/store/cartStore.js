// frontend/src/store/cartStore.js
// Simple shared in-memory cart — no localStorage needed

let cart = [];
const listeners = new Set();

const notify = () => listeners.forEach(fn => fn([...cart]));

export const cartStore = {
  getCart: () => [...cart],

  addItem: (item) => {
    const existing = cart.find(i => i.id === item.id && i.size === item.size);
    if (existing) {
      existing.quantity += item.quantity || 1;
    } else {
      cart.push({ ...item, quantity: item.quantity || 1 });
    }
    notify();
  },

  updateQty: (id, size, delta) => {
    cart = cart.map(i =>
      i.id === id && i.size === size
        ? { ...i, quantity: Math.max(1, i.quantity + delta) }
        : i
    );
    notify();
  },

  removeItem: (id, size) => {
    cart = cart.filter(i => !(i.id === id && i.size === size));
    notify();
  },

  clearCart: () => { cart = []; notify(); },

  subscribe: (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};