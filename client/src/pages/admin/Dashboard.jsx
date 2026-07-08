import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from "chart.js";
import { FaRupeeSign, FaBoxOpen, FaUsers, FaExclamationTriangle } from "react-icons/fa";
import api from "../../api/axios";
import Loader from "../../components/Loader";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div className="card flex items-center gap-3 p-4">
    <div className={`flex h-10 w-10 items-center justify-center rounded-md ${accent}`}>
      <Icon size={16} className="text-paper" />
    </div>
    <div>
      <p className="text-xs text-ink-400">{label}</p>
      <p className="font-display text-lg font-semibold">{value}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/admin/dashboard").then((res) => setStats(res.data.stats));
  }, []);

  if (!stats) return <Loader full />;

  const chartData = {
    labels: stats.salesTrend.map((d) => d._id.slice(5)),
    datasets: [
      {
        label: "Revenue (₹)",
        data: stats.salesTrend.map((d) => d.revenue),
        borderColor: "#F2A93B",
        backgroundColor: "rgba(242,169,59,0.15)",
        fill: true,
        tension: 0.35,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={FaRupeeSign} label="Total revenue" value={`₹${stats.totalRevenue.toLocaleString("en-IN")}`} accent="bg-marigold-600" />
        <StatCard icon={FaBoxOpen} label="Orders" value={stats.totalOrders} accent="bg-sage-400" />
        <StatCard icon={FaUsers} label="Customers" value={stats.totalCustomers} accent="bg-ink-600" />
        <StatCard icon={FaExclamationTriangle} label="Low stock items" value={stats.lowStockCount} accent="bg-berry" />
      </div>

      <div className="card p-5">
        <h2 className="font-display text-sm font-semibold">Revenue — last 7 days</h2>
        <div className="mt-4 h-64">
          <Line data={chartData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-display text-sm font-semibold">Order status breakdown</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {stats.statusBreakdown.map((s) => (
              <li key={s._id} className="flex justify-between border-b border-ink-100 pb-1.5 capitalize last:border-0 dark:border-ink-800">
                {s._id.replace(/_/g, " ")}
                <span className="font-mono">{s.count}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="font-display text-sm font-semibold">Top-selling products</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {stats.topProducts.map((p) => (
              <li key={p._id} className="flex justify-between border-b border-ink-100 pb-1.5 last:border-0 dark:border-ink-800">
                <span className="truncate">{p.name}</span>
                <span className="font-mono text-ink-400">{p.numSold} sold</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
