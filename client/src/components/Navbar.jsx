import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaSearch, FaShoppingBag, FaHeart, FaUser, FaMoon, FaSun, FaBars, FaTimes } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const handler = setTimeout(async () => {
      if (query.trim().length > 1) {
        const { data } = await api.get("/products/autocomplete", { params: { q: query } });
        setSuggestions(data.results);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(handler);
  }, [query]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const toggleDark = () => {
    document.documentElement.classList.toggle("dark");
    setDark((d) => !d);
  };

  const submitSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setShowSuggestions(false);
    navigate(`/shop?search=${encodeURIComponent(query)}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-paper/95 backdrop-blur dark:border-ink-800 dark:bg-ink-900/95">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <button className="md:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label="Menu">
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

        <Link to="/" className="font-display text-xl font-bold tracking-tight">
          Nova<span className="text-marigold">Mart</span>
        </Link>

        <nav className="hidden items-center gap-5 font-display text-sm md:flex">
          <Link to="/shop" className="hover:text-marigold-600">Shop</Link>
          <Link to="/shop?newArrival=true" className="hover:text-marigold-600">New Arrivals</Link>
          <Link to="/shop?flashSale=true" className="hover:text-marigold-600">Flash Sale</Link>
        </nav>

        <form ref={searchRef} onSubmit={submitSearch} className="relative ml-auto hidden max-w-md flex-1 md:block">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.length > 1 && setShowSuggestions(true)}
            placeholder="Search products, brands..."
            className="input pr-9"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400">
            <FaSearch size={14} />
          </button>
          {showSuggestions && suggestions.length > 0 && (
            <ul className="absolute z-50 mt-1 w-full rounded-md border border-ink-100 bg-white shadow-lg dark:border-ink-700 dark:bg-ink-800">
              {suggestions.map((p) => (
                <li key={p._id}>
                  <Link
                    to={`/products/${p.slug}`}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-ink-50 dark:hover:bg-ink-700"
                  >
                    <img src={p.images?.[0]?.url} alt="" className="h-8 w-8 rounded object-cover" />
                    <span className="flex-1 truncate">{p.name}</span>
                    <span className="ticket !text-xs">₹{p.price}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </form>

        <div className="ml-auto flex items-center gap-4 md:ml-0">
          <button onClick={toggleDark} aria-label="Toggle dark mode" className="text-ink-600 dark:text-ink-200">
            {dark ? <FaSun size={16} /> : <FaMoon size={16} />}
          </button>
          {user && (
            <Link to="/wishlist" aria-label="Wishlist" className="text-ink-600 dark:text-ink-200">
              <FaHeart size={16} />
            </Link>
          )}
          <Link to="/cart" aria-label="Cart" className="relative text-ink-600 dark:text-ink-200">
            <FaShoppingBag size={16} />
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-berry text-[10px] font-semibold text-paper">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="group relative">
              <button className="flex items-center gap-1 text-ink-600 dark:text-ink-200">
                <FaUser size={15} />
              </button>
              <div className="invisible absolute right-0 top-full w-44 rounded-md border border-ink-100 bg-white py-1 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100 dark:border-ink-700 dark:bg-ink-800">
                <p className="truncate border-b border-ink-100 px-3 py-2 text-xs text-ink-400 dark:border-ink-700">
                  {user.name}
                </p>
                <Link to="/profile" className="block px-3 py-2 text-sm hover:bg-ink-50 dark:hover:bg-ink-700">Profile</Link>
                <Link to="/orders" className="block px-3 py-2 text-sm hover:bg-ink-50 dark:hover:bg-ink-700">Orders</Link>
                {isAdmin && (
                  <Link to="/admin" className="block px-3 py-2 text-sm hover:bg-ink-50 dark:hover:bg-ink-700">Admin</Link>
                )}
                <button
                  onClick={logout}
                  className="block w-full px-3 py-2 text-left text-sm text-berry hover:bg-ink-50 dark:hover:bg-ink-700"
                >
                  Log out
                </button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="btn-primary !px-3 !py-1.5 text-sm">Log in</Link>
          )}
        </div>
      </div>

      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-ink-100 px-4 py-3 font-display text-sm md:hidden dark:border-ink-800">
          <Link to="/shop" onClick={() => setMenuOpen(false)}>Shop</Link>
          <Link to="/shop?newArrival=true" onClick={() => setMenuOpen(false)}>New Arrivals</Link>
          <Link to="/shop?flashSale=true" onClick={() => setMenuOpen(false)}>Flash Sale</Link>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
