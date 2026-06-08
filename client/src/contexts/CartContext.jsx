import { createContext, useContext, useReducer, useState } from "react";
import toast from "react-hot-toast";

const CartContext = createContext();

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const exists = state.find(i => i._id === action.payload._id);
      if (exists) {
        return state.map(i =>
          i._id === action.payload._id
            ? { ...i, qty: i.qty + action.payload.qty }
            : i
        );
      }
      return [...state, action.payload];
    }
    case "REMOVE":
      return state.filter(i => i._id !== action.id);
    case "UPDATE_QTY":
      if (action.qty < 1) return state.filter(i => i._id !== action.id);
      return state.map(i => i._id === action.id ? { ...i, qty: action.qty } : i);
    case "CLEAR":
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const [isOpen, setIsOpen] = useState(false);

  const addToCart = (product, qty = 1, options = {}) => {
    dispatch({ type: "ADD", payload: { ...product, qty, options } });
    setIsOpen(true);
    toast.success(`${product.name} added to cart`, {
      style: {
        fontFamily: "'Manrope', sans-serif",
        fontSize: "0.8rem",
        background: "#3a2a2a",
        color: "#f5e8e0",
        borderRadius: "0",
      },
      iconTheme: { primary: "#e8b0c0", secondary: "#3a2a2a" },
    });
  };

  const removeFromCart = (id) => dispatch({ type: "REMOVE", id });
  const updateQty = (id, qty) => dispatch({ type: "UPDATE_QTY", id, qty });
  const clearCart = () => dispatch({ type: "CLEAR" });

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  // ── Backward-compat aliases for existing pages ──────────────────────────
  const addItem = (productOrId, qty = 1) => {
    // If called with just an id (string), we can't add without product data.
    // Pages that use addItem(productId, qty) will need to pass the full product.
    if (typeof productOrId === "object") {
      addToCart(productOrId, qty);
    }
  };
  const removeItem = (id) => removeFromCart(id);
  const updateItem = (id, qty) => updateQty(id, qty);
  const subtotal = total;
  const itemCount = count;

  return (
    <CartContext.Provider value={{
      items, addToCart, removeFromCart,
      updateQty, clearCart,
      total, count, isOpen, setIsOpen,
      // backward-compat
      addItem, removeItem, updateItem,
      subtotal, itemCount,
      loading: false,
      refreshCart: () => {},
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};
