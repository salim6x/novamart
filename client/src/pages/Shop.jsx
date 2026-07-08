import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

const SORT_OPTIONS = [
  { value: "", label: "Relevance" },
  { value: "newest", label: "Newest" },
  { value: "priceAsc", label: "Price: Low to High" },
  { value: "priceDesc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "popularity", label: "Popularity" },
];

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);

  const page = Number(searchParams.get("page") || 1);

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data.categories));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = Object.fromEntries(searchParams.entries());
    api.get("/products", { params }).then((res) => {
      setProducts(res.data.products);
      setTotalPages(res.data.totalPages);
      setTotalResults(res.data.totalResults);
      setLoading(false);
    });
  }, [searchParams]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setSearchParams(next);
  };

  const goToPage = (p) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", p);
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold">
          {searchParams.get("search") ? `Results for "${searchParams.get("search")}"` : "Shop"}
        </h1>
        <p className="text-sm text-ink-400">{totalResults} products</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px_1fr]">
        {/* Filters */}
        <aside className="space-y-6">
          <div>
            <p className="mb-2 font-display text-sm font-semibold">Category</p>
            <ul className="space-y-1.5 text-sm">
              <li>
                <button
                  onClick={() => updateParam("category", "")}
                  className={!searchParams.get("category") ? "font-semibold text-marigold-600" : "text-ink-600 dark:text-ink-200"}
                >
                  All Categories
                </button>
              </li>
              {categories.map((c) => (
                <li key={c._id}>
                  <button
                    onClick={() => updateParam("category", c._id)}
                    className={
                      searchParams.get("category") === c._id
                        ? "font-semibold text-marigold-600"
                        : "text-ink-600 dark:text-ink-200"
                    }
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-2 font-display text-sm font-semibold">Price</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                defaultValue={searchParams.get("minPrice") || ""}
                onBlur={(e) => updateParam("minPrice", e.target.value)}
                className="input !py-1.5 text-sm"
              />
              <span className="text-ink-400">–</span>
              <input
                type="number"
                placeholder="Max"
                defaultValue={searchParams.get("maxPrice") || ""}
                onBlur={(e) => updateParam("maxPrice", e.target.value)}
                className="input !py-1.5 text-sm"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 font-display text-sm font-semibold">Minimum rating</p>
            <div className="flex gap-1">
              {[4, 3, 2, 1].map((r) => (
                <button
                  key={r}
                  onClick={() => updateParam("rating", searchParams.get("rating") === String(r) ? "" : r)}
                  className={`rounded-md border px-2 py-1 text-xs ${
                    searchParams.get("rating") === String(r)
                      ? "border-marigold bg-marigold/10 text-marigold-600"
                      : "border-ink-200 text-ink-400"
                  }`}
                >
                  {r}+
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Results */}
        <div>
          <div className="mb-4 flex justify-end">
            <select
              value={searchParams.get("sort") || ""}
              onChange={(e) => updateParam("sort", e.target.value)}
              className="input w-auto !py-1.5 text-sm"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <Loader />
          ) : products.length === 0 ? (
            <p className="py-16 text-center text-ink-400">No products match these filters yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => goToPage(p)}
                  className={`h-8 w-8 rounded-md text-sm ${
                    p === page ? "bg-ink-900 text-paper" : "border border-ink-200 text-ink-600"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
