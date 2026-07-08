import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const STATUSES = ["pending", "processing", "shipped", "out_for_delivery", "delivered", "cancelled"];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  const load = async () => {
    setLoading(true);
    const { data } = await api.get("/orders", { params: statusFilter ? { status: statusFilter } : {} });
    setOrders(data.orders);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const updateStatus = async (id, status) => {
    await api.put(`/orders/${id}/status`, { status, note: `Marked ${status} by admin` });
    toast.success("Order status updated.");
    load();
  };

  const updateReturn = async (id, status) => {
    await api.put(`/orders/${id}/return`, { status });
    toast.success("Return status updated.");
    load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold">Orders</h1>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input max-w-[200px]">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="mt-4 space-y-3">
          {orders.map((o) => (
            <div key={o._id} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-sm font-medium">{o.orderNumber}</p>
                  <p className="text-xs text-ink-400">{o.user?.name} · {o.user?.email}</p>
                </div>
                <p className="ticket !text-xs">₹{o.totalPrice.toLocaleString("en-IN")}</p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="text-xs text-ink-400">Status</label>
                <select
                  value={o.status}
                  onChange={(e) => updateStatus(o._id, e.target.value)}
                  className="input !w-auto !py-1.5 text-sm"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                  ))}
                </select>
                <span className="text-xs text-ink-400">
                  {o.paymentMethod === "cod" ? "Cash on delivery" : o.isPaid ? "Paid online" : "Payment pending"}
                </span>
              </div>

              {o.returnRequest && (
                <div className="mt-3 rounded-md bg-berry-50 p-3 text-sm">
                  <p className="font-medium text-berry">
                    Return requested — {o.returnRequest.reason}
                  </p>
                  {o.returnRequest.comment && <p className="text-xs text-ink-600">{o.returnRequest.comment}</p>}
                  <div className="mt-2 flex items-center gap-2">
                    <label className="text-xs text-ink-400">Return status</label>
                    <select
                      value={o.returnRequest.status}
                      onChange={(e) => updateReturn(o._id, e.target.value)}
                      className="input !w-auto !py-1 text-xs"
                    >
                      {["requested", "approved", "rejected", "picked_up", "refunded"].map((s) => (
                        <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          ))}
          {orders.length === 0 && <p className="py-8 text-center text-ink-400">No orders found.</p>}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
