import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (document.getElementById("razorpay-checkout-js")) return resolve(true);
    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const emptyAddress = { name: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "India", phone: "" };

const Checkout = () => {
  const { cart, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState({ ...emptyAddress, name: user?.name || "" });
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [placing, setPlacing] = useState(false);

  const shipping = subtotal >= 999 ? 0 : 49;
  const total = subtotal + shipping;

  const validateAddress = () =>
    address.name && address.line1 && address.city && address.state && address.postalCode && address.phone;

  const placeCodOrder = async () => {
    const { data } = await api.post("/orders/cod", { shippingAddress: address });
    await clearCart();
    navigate(`/order-success/${data.order._id}`);
  };

  const placeRazorpayOrder = async () => {
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      toast.error("Could not load Razorpay. Check your connection and try again.");
      return;
    }

    const { data: orderData } = await api.post("/orders/razorpay/create");

    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: "NovaMart",
      description: "Order payment",
      order_id: orderData.razorpayOrderId,
      handler: async (response) => {
        try {
          const { data } = await api.post("/orders/razorpay/verify", {
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            shippingAddress: address,
          });
          await clearCart();
          navigate(`/order-success/${data.order._id}`);
        } catch (err) {
          toast.error(err.response?.data?.message || "Payment verification failed.");
        }
      },
      prefill: { name: user?.name, email: user?.email, contact: address.phone },
      theme: { color: "#F2A93B" },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", () => toast.error("Payment failed. Please try again."));
    rzp.open();
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!validateAddress()) return toast.error("Please fill in all required address fields.");

    setPlacing(true);
    try {
      if (paymentMethod === "cod") await placeCodOrder();
      else await placeRazorpayOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not place order.");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="mt-6 grid gap-8 md:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="font-display text-sm font-semibold">Shipping address</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input required placeholder="Full name" className="input sm:col-span-2" value={address.name}
                onChange={(e) => setAddress({ ...address, name: e.target.value })} />
              <input required placeholder="Address line 1" className="input sm:col-span-2" value={address.line1}
                onChange={(e) => setAddress({ ...address, line1: e.target.value })} />
              <input placeholder="Address line 2 (optional)" className="input sm:col-span-2" value={address.line2}
                onChange={(e) => setAddress({ ...address, line2: e.target.value })} />
              <input required placeholder="City" className="input" value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })} />
              <input required placeholder="State" className="input" value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })} />
              <input required placeholder="Postal code" className="input" value={address.postalCode}
                onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} />
              <input required placeholder="Phone" className="input" value={address.phone}
                onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-display text-sm font-semibold">Payment method</h2>
            <div className="mt-3 space-y-2">
              <label className="flex items-center gap-2 rounded-md border border-ink-200 p-3 text-sm">
                <input type="radio" checked={paymentMethod === "razorpay"} onChange={() => setPaymentMethod("razorpay")} />
                Pay online (Razorpay — cards, UPI, netbanking)
              </label>
              <label className="flex items-center gap-2 rounded-md border border-ink-200 p-3 text-sm">
                <input type="radio" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
                Cash on Delivery
              </label>
            </div>
          </div>
        </div>

        <div className="card h-fit p-5">
          <h2 className="font-display text-sm font-semibold">Order summary</h2>
          <div className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-400">Subtotal</span>
              <span className="font-mono">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-400">Shipping</span>
              <span className="font-mono">{shipping === 0 ? "Free" : `₹${shipping}`}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-ink-100 pt-2 font-semibold">
              <span>Total</span>
              <span className="font-mono">₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>
          <button type="submit" disabled={placing || !cart.items?.length} className="btn-primary mt-5 w-full disabled:opacity-50">
            {placing ? "Placing order..." : "Place order"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
