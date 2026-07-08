import { useEffect, useState } from "react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

const Wishlist = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    api.get("/users/me/wishlist").then((res) => {
      setProducts(res.data.wishlist);
      setLoading(false);
    });

  useEffect(() => {
    load();
  }, []);

  const handleToggle = (productId) => setProducts((prev) => prev.filter((p) => p._id !== productId));

  if (loading) return <Loader full />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Your wishlist</h1>
      {products.length === 0 ? (
        <p className="mt-6 text-ink-400">Nothing saved yet. Tap the heart on any product to save it here.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} wishlisted onWishlistToggle={handleToggle} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
