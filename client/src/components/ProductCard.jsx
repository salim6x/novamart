import { Link } from "react-router-dom";
import { FaHeart, FaRegHeart, FaShoppingBag } from "react-icons/fa";
import { motion } from "framer-motion";
import StarRating from "./StarRating";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { useState } from "react";
import { toast } from "react-toastify";

const ProductCard = ({ product, wishlisted = false, onWishlistToggle }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);

  const image = product.images?.[0]?.url || "https://placehold.co/400x400?text=NovaMart";
  const onSale = product.flashSale?.isActive || product.compareAtPrice > product.price;

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) return toast.info("Log in to save items to your wishlist.");
    await api.post(`/users/me/wishlist/${product._id}`);
    onWishlistToggle?.(product._id);
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await addToCart(product._id, 1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div whileHover={{ y: -4 }} className="card group relative overflow-hidden">
      <Link to={`/products/${product.slug}`}>
        <div className="relative aspect-square overflow-hidden bg-ink-50">
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
          {onSale && (
            <span className="absolute left-2 top-2 rounded-sm bg-berry px-2 py-0.5 text-[11px] font-mono font-semibold text-paper">
              SALE
            </span>
          )}
          <button
            onClick={handleWishlist}
            aria-label="Toggle wishlist"
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-berry shadow-sm transition hover:scale-110"
          >
            {wishlisted ? <FaHeart size={14} /> : <FaRegHeart size={14} />}
          </button>
        </div>
        <div className="space-y-1.5 p-3">
          <p className="truncate text-xs uppercase tracking-wide text-ink-400">{product.brand}</p>
          <h3 className="truncate font-display text-sm font-medium text-ink-900">{product.name}</h3>
          <StarRating rating={product.rating} count={product.numReviews} />
        </div>
      </Link>
      <div className="flex items-center justify-between px-3 pb-3">
        <div className="flex items-baseline gap-2">
          <span className="ticket">₹{product.price.toLocaleString("en-IN")}</span>
          {product.compareAtPrice > product.price && (
            <span className="text-xs text-ink-400 line-through">
              ₹{product.compareAtPrice.toLocaleString("en-IN")}
            </span>
          )}
        </div>
        <button
          onClick={handleAddToCart}
          disabled={busy}
          aria-label="Add to cart"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-900 text-paper transition hover:bg-marigold hover:text-ink-900 disabled:opacity-50"
        >
          <FaShoppingBag size={13} />
        </button>
      </div>
    </motion.div>
  );
};

export default ProductCard;
