import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";
import api from "../api/axios";
import Loader from "../components/Loader";

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then((res) => setOrder(res.data.order));
  }, [id]);

  if (!order) return <Loader full />;

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <FaCheckCircle className="mx-auto text-5xl text-sage-400" />
      <h1 className="mt-4 font-display text-2xl font-semibold">Order confirmed</h1>
      <p className="mt-2 text-ink-400">
        Order <span className="font-mono">{order.orderNumber}</span> is being prepared.
        {order.paymentMethod === "cod" ? " Pay on delivery." : " Payment received."}
      </p>
      <p className="mt-4 font-mono text-lg font-semibold">₹{order.totalPrice.toLocaleString("en-IN")}</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/orders" className="btn-primary">View orders</Link>
        <Link to="/shop" className="btn-secondary">Keep shopping</Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
