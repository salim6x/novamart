import { Link, useNavigate } from "react-router-dom";
import { FaTrash } from "react-icons/fa";
import { useCart } from "../context/CartContext";

const Cart = () => {
  const { cart, subtotal, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-ink-400">Find something you'll love from the shop.</p>
        <Link to="/shop" className="btn-primary mt-6 inline-flex">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Your cart</h1>

      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {cart.items.map((item) => (
            <div key={`${item.product}-${item.variantId}`} className="card flex gap-4 p-4">
              <img src={item.image} alt={item.name} className="h-20 w-20 rounded-md object-cover" />
              <div className="flex-1">
                <p className="font-display text-sm font-medium">{item.name}</p>
                <span className="ticket mt-1 !text-xs">₹{item.price.toLocaleString("en-IN")}</span>
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex items-center rounded-md border border-ink-200">
                    <button
                      onClick={() => updateQuantity(item.product, item.quantity - 1, item.variantId)}
                      className="px-2.5 py-1"
                    >
                      −
                    </button>
                    <span className="w-7 text-center text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product, item.quantity + 1, item.variantId)}
                      className="px-2.5 py-1"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product, item.variantId)}
                    aria-label="Remove"
                    className="text-berry"
                  >
                    <FaTrash size={13} />
                  </button>
                </div>
              </div>
              <p className="font-mono text-sm font-medium">
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>

        <div className="card h-fit p-5">
          <h2 className="font-display text-sm font-semibold">Order summary</h2>
          <div className="mt-3 flex justify-between text-sm">
            <span className="text-ink-400">Subtotal</span>
            <span className="font-mono">₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          <p className="mt-1 text-xs text-ink-400">Shipping and taxes calculated at checkout.</p>
          <button onClick={() => navigate("/checkout")} className="btn-primary mt-5 w-full">
            Proceed to checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
