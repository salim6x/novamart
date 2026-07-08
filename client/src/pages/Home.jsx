import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

const useCountdown = (endsAt) => {
  const [timeLeft, setTimeLeft] = useState("");
  useEffect(() => {
    if (!endsAt) return;
    const tick = () => {
      const diff = new Date(endsAt).getTime() - Date.now();
      if (diff <= 0) return setTimeLeft("Deal ended");
      const h = Math.floor(diff / 3.6e6);
      const m = Math.floor((diff % 3.6e6) / 6e4);
      const s = Math.floor((diff % 6e4) / 1000);
      setTimeLeft(`${h}h ${m}m ${s}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);
  return timeLeft;
};

const Section = ({ title, subtitle, children, viewAllHref }) => (
  <section className="mx-auto max-w-7xl px-4 py-10">
    <div className="mb-5 flex items-end justify-between">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-paper md:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-ink-400">{subtitle}</p>}
      </div>
      {viewAllHref && (
        <Link to={viewAllHref} className="font-display text-sm font-medium text-marigold-600 hover:underline">
          View all →
        </Link>
      )}
    </div>
    {children}
  </section>
);

const Grid = ({ products }) => (
  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
    {products.map((p) => (
      <ProductCard key={p._id} product={p} />
    ))}
  </div>
);

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [flashSale, setFlashSale] = useState([]);
  const [loading, setLoading] = useState(true);

  const dealEndsAt = flashSale[0]?.flashSale?.endsAt;
  const countdown = useCountdown(dealEndsAt);

  useEffect(() => {
    const load = async () => {
      const [catRes, featRes, bestRes, newRes, flashRes] = await Promise.all([
        api.get("/categories"),
        api.get("/products", { params: { featured: true, limit: 8 } }),
        api.get("/products", { params: { bestSeller: true, limit: 8 } }),
        api.get("/products", { params: { newArrival: true, limit: 8 } }),
        api.get("/products", { params: { flashSale: true, limit: 4 } }),
      ]);
      setCategories(catRes.data.categories);
      setFeatured(featRes.data.products);
      setBestSellers(bestRes.data.products);
      setNewArrivals(newRes.data.products);
      setFlashSale(flashRes.data.products);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <Loader full />;

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-ink-100 bg-gradient-to-b from-ink-50 to-paper dark:border-ink-800 dark:from-ink-800 dark:to-ink-900">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:grid-cols-2 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col justify-center"
          >
            <span className="ticket w-fit">This week only</span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-ink-900 dark:text-paper md:text-5xl">
              Everyday shopping, <span className="text-marigold-600">honestly priced.</span>
            </h1>
            <p className="mt-4 max-w-md text-ink-400">
              Electronics, fashion, home, and beauty — curated shelves, transparent prices, and checkout
              in under a minute.
            </p>
            <div className="mt-6 flex gap-3">
              <Link to="/shop" className="btn-primary">Start shopping</Link>
              <Link to="/shop?flashSale=true" className="btn-secondary">See flash deals</Link>
            </div>
          </motion.div>

          {/* Category ticket rail */}
          <div className="flex items-center">
            <div className="flex w-full snap-x gap-3 overflow-x-auto pb-2">
              {categories.map((c) => (
                <Link
                  key={c._id}
                  to={`/shop?category=${c._id}`}
                  className="ticket-perforated flex min-w-[140px] snap-start flex-col justify-between rounded-md border border-ink-100 bg-white p-4 dark:border-ink-700 dark:bg-ink-800"
                >
                  <span className="font-display text-sm font-semibold text-ink-900 dark:text-paper">{c.name}</span>
                  <span className="mt-6 font-mono text-xs text-ink-400">Shop now →</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {flashSale.length > 0 && (
        <Section
          title="Deals of the day"
          subtitle={dealEndsAt ? `Ends in ${countdown}` : "Limited-time offers"}
          viewAllHref="/shop?flashSale=true"
        >
          <Grid products={flashSale} />
        </Section>
      )}

      {featured.length > 0 && (
        <Section title="Featured products" viewAllHref="/shop?featured=true">
          <Grid products={featured} />
        </Section>
      )}

      {bestSellers.length > 0 && (
        <Section title="Best sellers" subtitle="What everyone's buying" viewAllHref="/shop?bestSeller=true">
          <Grid products={bestSellers} />
        </Section>
      )}

      {newArrivals.length > 0 && (
        <Section title="New arrivals" viewAllHref="/shop?newArrival=true">
          <Grid products={newArrivals} />
        </Section>
      )}
    </div>
  );
};

export default Home;
