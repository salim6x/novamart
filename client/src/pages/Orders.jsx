import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";

const STATUS_COLORS = {
  pending: "text-ink-400",
  processing: "text-marigold-600",
  shipped: "text-sage-400",
  out_for_delivery: "text-sage-400",
  delivered: "text-sage-600",
  cancelled: "text-berry",
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/orders/my").then((res) => {
      setOrders(res.data.orders);
      setLoading(false);
    });
  }, []);

  if (loading) return <Loader full />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Order history</h1>

      {orders.length === 0 ? (
        <p className="mt-6 text-ink-400">No orders yet.</p>
      ) : (
        <div className="mt-6 space-y-3">
          {orders.map((o) => (
            <Link key={o._id} to={`/orders/${o._id}`} className="card flex items-center justify-between p-4">
              <div>
                <p className="font-mono text-sm font-medium">{o.orderNumber}</p>
                <p className="text-xs text-ink-400">{new Date(o.createdAt).toLocaleDateString()}</p>
              </div>
              <p className={`text-sm font-medium capitalize ${STATUS_COLORS[o.status]}`}>
                {o.status.replace(/_/g, " ")}
              </p>
              <p className="ticket !text-xs">₹{o.totalPrice.toLocaleString("en-IN")}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
