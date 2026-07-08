import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import Loader from "../components/Loader";
import StarRating from "../components/StarRating";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const ProductDetail = () => {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get(`/products/${slug}`);
    setProduct(data.product);
    setActiveImage(0);
    setSelectedVariant(data.product.variants?.[0]?._id || null);
    setLoading(false);

    const relRes = await api.get(`/products/${data.product._id}/related`);
    setRelated(relRes.data.products);
  };

  useEffect(() => {
    load();
    window.scrollTo(0, 0);
  }, [slug]);

  if (loading || !product) return <Loader full />;

  const stock =
    product.variants?.length > 0
      ? product.variants.find((v) => v._id === selectedVariant)?.stock ?? 0
      : product.stock;

  const handleAddToCart = async () => {
    await addToCart(product._id, quantity, selectedVariant);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return toast.info("Log in to leave a review.");
    try {
      await api.post(`/products/${product._id}/reviews`, reviewForm);
      toast.success("Review submitted. Thanks!");
      setReviewForm({ rating: 5, comment: "" });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit review.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-10 md:grid-cols-2">
        {/* Images */}
        <div>
          <div className="aspect-square overflow-hidden rounded-lg bg-ink-50">
            <img
              src={product.images?.[activeImage]?.url || "https://placehold.co/600x600"}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`h-16 w-16 overflow-hidden rounded-md border-2 ${
                    activeImage === i ? "border-marigold" : "border-transparent"
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-400">{product.brand}</p>
          <h1 className="mt-1 font-display text-2xl font-bold md:text-3xl">{product.name}</h1>
          <div className="mt-2">
            <StarRating rating={product.rating} count={product.numReviews} size={16} />
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="ticket text-base">₹{product.price.toLocaleString("en-IN")}</span>
            {product.compareAtPrice > product.price && (
              <span className="text-ink-400 line-through">₹{product.compareAtPrice.toLocaleString("en-IN")}</span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink-600 dark:text-ink-200">{product.description}</p>

          {product.variants?.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 font-display text-sm font-semibold">Size</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v._id}
                    onClick={() => setSelectedVariant(v._id)}
                    disabled={v.stock === 0}
                    className={`rounded-md border px-3 py-1.5 text-sm ${
                      selectedVariant === v._id
                        ? "border-marigold bg-marigold/10 text-marigold-600"
                        : "border-ink-200 text-ink-600 disabled:opacity-40"
                    }`}
                  >
                    {v.size || v.color}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-4 text-sm">
            {stock > 0 ? (
              stock <= 5 ? (
                <span className="font-medium text-berry">Only {stock} left in stock</span>
              ) : (
                <span className="font-medium text-sage-400">In stock</span>
              )
            ) : (
              <span className="font-medium text-berry">Out of stock</span>
            )}
          </p>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex items-center rounded-md border border-ink-200">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-3 py-2">−</button>
              <span className="w-8 text-center text-sm">{quantity}</span>
              <button onClick={() => setQuantity((q) => Math.min(stock, q + 1))} className="px-3 py-2">+</button>
            </div>
            <button onClick={handleAddToCart} disabled={stock === 0} className="btn-primary flex-1 disabled:opacity-50">
              Add to cart
            </button>
          </div>

          <div className="mt-6 flex gap-4 text-xs text-ink-400">
            <span>SKU: {product.sku}</span>
            {product.barcode && <span>Barcode: {product.barcode}</span>}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-14 max-w-2xl">
        <h2 className="font-display text-xl font-semibold">Customer reviews</h2>
        <div className="mt-4 space-y-4">
          {product.reviews?.length === 0 && <p className="text-sm text-ink-400">No reviews yet. Be the first.</p>}
          {product.reviews?.map((r) => (
            <div key={r._id} className="card p-4">
              <div className="flex items-center justify-between">
                <p className="font-display text-sm font-semibold">{r.name}</p>
                <StarRating rating={r.rating} />
              </div>
              <p className="mt-2 text-sm text-ink-600 dark:text-ink-200">{r.comment}</p>
            </div>
          ))}
        </div>

        <form onSubmit={submitReview} className="mt-6 space-y-3">
          <p className="font-display text-sm font-semibold">Write a review</p>
          <select
            value={reviewForm.rating}
            onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
            className="input w-auto"
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>{r} stars</option>
            ))}
          </select>
          <textarea
            required
            value={reviewForm.comment}
            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
            placeholder="Share your experience..."
            className="input min-h-24"
          />
          <button className="btn-secondary">Submit review</button>
        </form>
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 font-display text-xl font-semibold">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
