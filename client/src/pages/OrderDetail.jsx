import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import Loader from "../components/Loader";

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [returnReason, setReturnReason] = useState("");
  const [showReturnForm, setShowReturnForm] = useState(false);

  const load = () => api.get(`/orders/${id}`).then((res) => setOrder(res.data.order));

  useEffect(() => {
    load();
  }, [id]);

  if (!order) return <Loader full />;

  const handleCancel = async () => {
    if (!confirm("Cancel this order?")) return;
    await api.post(`/orders/${id}/cancel`);
    toast.success("Order cancelled.");
    load();
  };

  const handleReturn = async (e) => {
    e.preventDefault();
    await api.post(`/orders/${id}/return`, { reason: returnReason });
    toast.success("Return requested.");
    setShowReturnForm(false);
    load();
  };

  const canCancel = !["shipped", "out_for_delivery", "delivered", "cancelled"].includes(order.status);
  const canReturn = order.status === "delivered" && !order.returnRequest;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Order {order.orderNumber}</h1>
        <span className="text-sm capitalize text-ink-400">{order.status.replace(/_/g, " ")}</span>
      </div>

      <div className="card mt-6 p-5">
        <h2 className="font-display text-sm font-semibold">Items</h2>
        <div className="mt-3 space-y-3">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <img src={item.image} alt="" className="h-14 w-14 rounded-md object-cover" />
              <div className="flex-1">
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs text-ink-400">Qty: {item.quantity}</p>
              </div>
              <p className="font-mono text-sm">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 border-t border-ink-100 pt-3 text-sm">
          <div className="flex justify-between"><span className="text-ink-400">Items</span><span className="font-mono">₹{order.itemsPrice}</span></div>
          <div className="flex justify-between"><span className="text-ink-400">Shipping</span><span className="font-mono">₹{order.shippingPrice}</span></div>
          <div className="flex justify-between font-semibold"><span>Total</span><span className="font-mono">₹{order.totalPrice}</span></div>
        </div>
      </div>

      <div className="card mt-4 p-5">
        <h2 className="font-display text-sm font-semibold">Tracking</h2>
        <ol className="mt-3 space-y-2 border-l border-ink-100 pl-4">
          {order.trackingHistory.map((t, i) => (
            <li key={i} className="relative text-sm">
              <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-marigold" />
              <span className="font-medium capitalize">{t.status.replace(/_/g, " ")}</span>
              {t.note && <span className="text-ink-400"> — {t.note}</span>}
              <span className="block text-xs text-ink-400">{new Date(t.updatedAt).toLocaleString()}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="card mt-4 p-5">
        <h2 className="font-display text-sm font-semibold">Shipping address</h2>
        <p className="mt-2 text-sm text-ink-600 dark:text-ink-200">
          {order.shippingAddress.name}, {order.shippingAddress.line1}, {order.shippingAddress.city},{" "}
          {order.shippingAddress.state} {order.shippingAddress.postalCode}
        </p>
      </div>

      <div className="mt-6 flex gap-3">
        {canCancel && <button onClick={handleCancel} className="btn-secondary">Cancel order</button>}
        {canReturn && (
          <button onClick={() => setShowReturnForm((s) => !s)} className="btn-secondary">Request return</button>
        )}
      </div>

      {order.returnRequest && (
        <div className="card mt-4 p-5 text-sm">
          <p className="font-display font-semibold">Return status: <span className="capitalize">{order.returnRequest.status}</span></p>
          <p className="mt-1 text-ink-400">Reason: {order.returnRequest.reason}</p>
        </div>
      )}

      {showReturnForm && (
        <form onSubmit={handleReturn} className="card mt-4 space-y-3 p-5">
          <textarea
            required placeholder="Why are you returning this order?" className="input min-h-20"
            value={returnReason} onChange={(e) => setReturnReason(e.target.value)}
          />
          <button className="btn-primary">Submit return request</button>
        </form>
      )}
    </div>
  );
};

export default OrderDetail;
