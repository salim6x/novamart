import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data } = await api.get("/admin/customers");
    setCustomers(data.customers);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (id) => {
    await api.put(`/admin/customers/${id}/toggle-active`);
    toast.success("Customer status updated.");
    load();
  };

  if (loading) return <Loader full />;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Customers</h1>

      <div className="mt-4 overflow-x-auto rounded-lg border border-ink-100 dark:border-ink-800">
        <table className="w-full text-sm">
          <thead className="bg-ink-50 text-left text-xs uppercase text-ink-400 dark:bg-ink-800">
            <tr>
              <th className="px-4 py-2.5">Name</th>
              <th className="px-4 py-2.5">Email</th>
              <th className="px-4 py-2.5">Verified</th>
              <th className="px-4 py-2.5">Joined</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id} className="border-t border-ink-100 dark:border-ink-800">
                <td className="px-4 py-2.5">{c.name}</td>
                <td className="px-4 py-2.5 text-ink-400">{c.email}</td>
                <td className="px-4 py-2.5">{c.isEmailVerified ? "Yes" : "No"}</td>
                <td className="px-4 py-2.5 text-ink-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-2.5">
                  <span className={c.isActive ? "text-sage-600" : "text-berry"}>{c.isActive ? "Active" : "Disabled"}</span>
                </td>
                <td className="px-4 py-2.5 text-right">
                  <button onClick={() => toggleActive(c._id)} className="btn-secondary !px-2.5 !py-1 text-xs">
                    {c.isActive ? "Disable" : "Enable"}
                  </button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-400">No customers yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCustomers;
