import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { cartAPI } from '../services/api';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('reactcart_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [notification, setNotification] = useState(null);
  const previousUserIdRef = useRef(null);

  // Sync / Load User Cart on Login or User Change
  useEffect(() => {
    const handleUserChange = async () => {
      if (user && user.id) {
        try {
          // If transitioning from guest to logged-in user, sync any local items
          const guestItems = cartItems.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
          }));

          let loadedItems = [];
          if (guestItems.length > 0 && previousUserIdRef.current === null) {
            // Merge guest cart with user's permanent server cart
            const res = await cartAPI.syncCart(guestItems);
            loadedItems = res.data.map((item) => ({
              id: item.product_id,
              name: item.name,
              slug: item.slug,
              price: item.price,
              image_url: item.image_url,
              stock: item.stock,
              quantity: item.quantity,
            }));
          } else {
            // Load user's saved cart from backend database
            const res = await cartAPI.getCart();
            loadedItems = res.data.map((item) => ({
              id: item.product_id,
              name: item.name,
              slug: item.slug,
              price: item.price,
              image_url: item.image_url,
              stock: item.stock,
              quantity: item.quantity,
            }));
          }

          // If server returned items, restore them
          if (loadedItems && loadedItems.length > 0) {
            setCartItems(loadedItems);
            localStorage.setItem('reactcart_cart', JSON.stringify(loadedItems));
            localStorage.setItem(`reactcart_cart_user_${user.id}`, JSON.stringify(loadedItems));
          } else {
            // Check local user backup if any
            const localUserBackup = localStorage.getItem(`reactcart_cart_user_${user.id}`);
            if (localUserBackup) {
              const backupItems = JSON.parse(localUserBackup);
              if (backupItems.length > 0) {
                setCartItems(backupItems);
                // Also sync to server
                cartAPI.syncCart(backupItems.map(i => ({ product_id: i.id, quantity: i.quantity })));
              }
            }
          }
        } catch (err) {
          console.error("Failed to load user saved cart from server:", err);
          // Fallback to local user-specific cache
          try {
            const cached = localStorage.getItem(`reactcart_cart_user_${user.id}`);
            if (cached) {
              setCartItems(JSON.parse(cached));
            }
          } catch {}
        }
        previousUserIdRef.current = user.id;
      } else {
        previousUserIdRef.current = null;
      }
    };

    handleUserChange();
  }, [user?.id]);

  // Handle Logout: Clear active cart view, but user's cart is safely stored on server & in user cache
  useEffect(() => {
    const handleLogout = () => {
      // Save snapshot in user-scoped cache before clearing active view
      if (user && user.id && cartItems.length > 0) {
        localStorage.setItem(`reactcart_cart_user_${user.id}`, JSON.stringify(cartItems));
      }
      setCartItems([]);
      localStorage.removeItem('reactcart_cart');
    };

    window.addEventListener('reactcart_logout', handleLogout);
    return () => window.removeEventListener('reactcart_logout', handleLogout);
  }, [user?.id, cartItems]);

  // Persist active cart and user cache on change (guard against overwriting with empty array on logout)
  useEffect(() => {
    if (cartItems.length > 0) {
      localStorage.setItem('reactcart_cart', JSON.stringify(cartItems));
      if (user && user.id) {
        localStorage.setItem(`reactcart_cart_user_${user.id}`, JSON.stringify(cartItems));
      }
    }
  }, [cartItems, user?.id]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3500);
  };

  const addToCart = async (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.id === product.id);
      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, product.stock || 999);
        showNotification(`Updated quantity of "${product.name}" to ${newQty}`);
        return prevItems.map((item) =>
          item.id === product.id ? { ...item, quantity: newQty } : item
        );
      } else {
        const initialQty = Math.min(quantity, product.stock || 999);
        showNotification(`Added "${product.name}" to cart!`);
        return [
          ...prevItems,
          {
            id: product.id,
            name: product.name,
            slug: product.slug,
            price: product.price,
            image_url: product.image_url,
            stock: product.stock,
            quantity: initialQty,
          },
        ];
      }
    });

    // Save to server database if logged in
    if (token) {
      try {
        await cartAPI.addItem(product.id, quantity);
      } catch (err) {
        console.error("Error saving cart item to database", err);
      }
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === productId) {
          const validQty = Math.min(quantity, item.stock || 999);
          return { ...item, quantity: validQty };
        }
        return item;
      })
    );

    // Save to server database if logged in
    if (token) {
      try {
        await cartAPI.updateItem(productId, quantity);
      } catch (err) {
        console.error("Error updating cart item in database", err);
      }
    }
  };

  const removeFromCart = async (productId) => {
    setCartItems((prevItems) => {
      const itemToRemove = prevItems.find((i) => i.id === productId);
      if (itemToRemove) {
        showNotification(`Removed "${itemToRemove.name}" from cart`, 'info');
      }
      const next = prevItems.filter((item) => item.id !== productId);
      if (next.length === 0) {
        localStorage.removeItem('reactcart_cart');
        if (user && user.id) {
          localStorage.removeItem(`reactcart_cart_user_${user.id}`);
        }
      }
      return next;
    });

    // Remove from server database if logged in
    if (token) {
      try {
        await cartAPI.removeItem(productId);
      } catch (err) {
        console.error("Error removing cart item from database", err);
      }
    }
  };

  const clearCart = async () => {
    setCartItems([]);
    localStorage.removeItem('reactcart_cart');
    if (user && user.id) {
      localStorage.removeItem(`reactcart_cart_user_${user.id}`);
    }

    // Clear on server database if logged in
    if (token) {
      try {
        await cartAPI.clearCart();
      } catch (err) {
        console.error("Error clearing cart on database", err);
      }
    }
  };

  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = subtotal === 0 ? 0 : subtotal >= 100 ? 0 : 10;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const grandTotal = Math.round((subtotal + shipping + tax) * 100) / 100;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        subtotal,
        shipping,
        tax,
        grandTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        notification,
        dismissNotification: () => setNotification(null),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
