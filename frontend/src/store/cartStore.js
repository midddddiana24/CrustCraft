import API_BASE from '../config';

const STORAGE_KEY = 'crustcraft_cart';

const loadCart = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

let cart = loadCart();
const listeners = new Set();

const persistAndNotify = () => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch {}
  listeners.forEach(fn => fn([...cart]));
};

export const cartStore = {
  getCart: () => [...cart],

  addItem: (item) => {
    const existing = cart.find(i => i.id === item.id && i.size === item.size);
    if (existing) {
      existing.quantity += item.quantity || 1;
    } else {
      cart.push({ ...item, quantity: item.quantity || 1 });
    }
    persistAndNotify();
  },

  updateQty: (id, size, delta) => {
    cart = cart.map(i =>
      i.id === id && i.size === size
        ? { ...i, quantity: Math.max(1, i.quantity + delta) }
        : i
    );
    persistAndNotify();
  },

  removeItem: (id, size) => {
    cart = cart.filter(i => !(i.id === id && i.size === size));
    persistAndNotify();
  },

  clearCart: () => { cart = []; persistAndNotify(); },

  subscribe: (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};
