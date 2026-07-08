import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";
import { toast } from "react-toastify";

const Footer = () => {
  const handleSubscribe = (e) => {
    e.preventDefault();
    toast.success("Subscribed! Watch your inbox for deals.");
    e.target.reset();
  };

  return (
    <footer className="mt-20 border-t border-ink-100 bg-ink-900 text-ink-100">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 md:grid-cols-5">
        <div className="col-span-2">
          <p className="font-display text-lg font-bold text-paper">
            Nova<span className="text-marigold">Mart</span>
          </p>
          <p className="mt-2 max-w-xs text-sm text-ink-400">
            Honest prices, fast delivery. Everything you need, one shelf at a time.
          </p>
          <form onSubmit={handleSubscribe} className="mt-4 flex max-w-xs gap-2">
            <input type="email" required placeholder="Your email" className="input !bg-ink-800 !border-ink-600 !text-paper" />
            <button className="btn-primary !px-3 !py-2 text-sm shrink-0">Subscribe</button>
          </form>
          <div className="mt-4 flex gap-3 text-ink-400">
            <a href="#" aria-label="Facebook"><FaFacebookF /></a>
            <a href="#" aria-label="Instagram"><FaInstagram /></a>
            <a href="#" aria-label="Twitter"><FaTwitter /></a>
          </div>
        </div>

        <div>
          <p className="font-display text-sm font-semibold text-paper">Shop</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-400">
            <li><Link to="/shop">All Products</Link></li>
            <li><Link to="/shop?newArrival=true">New Arrivals</Link></li>
            <li><Link to="/shop?bestSeller=true">Best Sellers</Link></li>
            <li><Link to="/shop?flashSale=true">Flash Sale</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-semibold text-paper">Company</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-400">
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-semibold text-paper">Policies</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-400">
            <li><Link to="/policies/privacy">Privacy Policy</Link></li>
            <li><Link to="/policies/terms">Terms & Conditions</Link></li>
            <li><Link to="/policies/shipping">Shipping Policy</Link></li>
            <li><Link to="/policies/returns">Return & Refund</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-800 py-4 text-center text-xs text-ink-400">
        © {new Date().getFullYear()} NovaMart. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
