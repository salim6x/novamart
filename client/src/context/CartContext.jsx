import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) return setCart({ items: [] });
    setLoading(true);
    try {
      const { data } = await api.get("/cart");
      setCart(data.cart);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1, variantId = null) => {
    if (!user) {
      toast.info("Please log in to add items to your cart.");
      return;
    }
    const { data } = await api.post("/cart/items", { productId, quantity, variantId });
    setCart(data.cart);
    toast.success("Added to cart.");
  };

  const updateQuantity = async (productId, quantity, variantId = null) => {
    const { data } = await api.put(`/cart/items/${productId}`, { quantity }, { params: { variantId } });
    setCart(data.cart);
  };

  const removeFromCart = async (productId, variantId = null) => {
    const { data } = await api.delete(`/cart/items/${productId}`, { params: { variantId } });
    setCart(data.cart);
    toast.info("Item removed from cart.");
  };

  const clearCart = async () => {
    const { data } = await api.delete("/cart");
    setCart(data.cart);
  };

  const itemCount = cart.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
  const subtotal = cart.items?.reduce((sum, i) => sum + i.price * i.quantity, 0) || 0;

  return (
    <CartContext.Provider
      value={{ cart, loading, itemCount, subtotal, addToCart, updateQuantity, removeFromCart, clearCart, fetchCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
