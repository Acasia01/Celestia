import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext(null);

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD': {
      const exists = state.items.find(
        (i) => i._id === action.item._id && i.size === action.item.size
      );
      if (exists) {
        return {
          ...state,
          items: state.items.map((i) =>
            i._id === action.item._id && i.size === action.item.size
              ? { ...i, qty: i.qty + (action.item.qty || 1) }
              : i
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { ...action.item, qty: action.item.qty || 1 }],
      };
    }
    case 'REMOVE':
      return {
        ...state,
        items: state.items.filter(
          (i) => !(i._id === action.id && i.size === action.size)
        ),
      };
    case 'UPDATE_QTY':
      if (action.qty < 1) return state;
      return {
        ...state,
        items: state.items.map((i) =>
          i._id === action.id && i.size === action.size
            ? { ...i, qty: action.qty }
            : i
        ),
      };
    case 'CLEAR':
      return { ...state, items: [] };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(
    cartReducer,
    { items: [] },
    (init) => {
      try {
        return JSON.parse(localStorage.getItem('celestia_cart')) || init;
      } catch {
        return init;
      }
    }
  );

  useEffect(() => {
    localStorage.setItem('celestia_cart', JSON.stringify(state));
  }, [state]);

  const itemCount = state.items.reduce((s, i) => s + i.qty, 0);
  const subtotal = state.items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal >= 4999 ? 0 : 199;
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + shipping + tax;

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        itemCount,
        subtotal,
        shipping,
        tax,
        total,
        addItem: (item) => dispatch({ type: 'ADD', item }),
        removeItem: (id, size) => dispatch({ type: 'REMOVE', id, size }),
        updateQty: (id, size, qty) => dispatch({ type: 'UPDATE_QTY', id, size, qty }),
        clearCart: () => dispatch({ type: 'CLEAR' }),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};