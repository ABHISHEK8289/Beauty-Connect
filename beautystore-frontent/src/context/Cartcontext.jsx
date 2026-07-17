import React, { createContext, useContext, useState, useEffect } from 'react';

const Cartcontext = createContext();

export const CartProvider = ({ children }) => {

  // ─── Load cart from localStorage on first render ────────────
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('beautyCart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // ─── Save cart to localStorage whenever it changes ──────────
  useEffect(() => {
    try {
      localStorage.setItem('beautyCart', JSON.stringify(cartItems));
    } catch {
      console.error('Failed to save cart to localStorage');
    }
  }, [cartItems]);

  // ─── ADD TO CART ─────────────────────────────────────────────
  const addToCart = (product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item._id === product._id);
      if (existing) {
        return prev.map(item =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  // ─── REMOVE FROM CART ────────────────────────────────────────
  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item._id !== productId));
  };

  // ─── UPDATE QUANTITY ─────────────────────────────────────────
  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item._id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  // ─── CLEAR CART ──────────────────────────────────────────────
  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('beautyCart');
  };

  // ─── HELPERS ─────────────────────────────────────────────────
  const getCartQuantity = (productId) => {
    const item = cartItems.find(i => i._id === productId);
    return item ? item.quantity : 0;
  };

  const getTotalItems = () =>
    cartItems.reduce((total, item) => total + item.quantity, 0);

  const getTotalPrice = () =>
    cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <Cartcontext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getCartQuantity,
      getTotalItems,
      getTotalPrice,
    }}>
      {children}
    </Cartcontext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(Cartcontext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};

export default Cartcontext;