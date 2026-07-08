import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaPlus, FaTrash, FaPen, FaDownload } from "react-icons/fa";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const toCsv = (rows) => {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => `"${String(row[h]).replace(/"/g, '""')}"`).join(","));
  }
  return lines.join("\n");
};

const downloadCsv = (rows, filename) => {
  const blob = new Blob([toCsv(rows)], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    const { data } = await api.get("/products", { params: { search, limit: 50 } });
    setProducts(data.products);
    setLoading(false);
  };

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    await api.delete(`/products/${id}`);
    toast.success("Product deleted.");
    load();
  };

  const exportCsv = () => {
    downloadCsv(
      products.map((p) => ({
        name: p.name,
        sku: p.sku,
        brand: p.brand,
        price: p.price,
        stock: p.totalStock ?? p.stock,
        rating: p.rating,
      })),
      "novamart-products.csv"
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold">Products</h1>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="btn-secondary !px-3 !py-2 text-sm">
            <FaDownload size={12} /> Export CSV
          </button>
          <Link to="/admin/products/new" className="btn-primary !px-3 !py-2 text-sm">
            <FaPlus size={12} /> Add product
          </Link>
        </div>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search products..."
        className="input mt-4 max-w-sm"
      />

      {loading ? (
        <Loader />
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border border-ink-100 dark:border-ink-800">
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-left text-xs uppercase text-ink-400 dark:bg-ink-800">
              <tr>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-4 py-2.5">SKU</th>
                <th className="px-4 py-2.5">Price</th>
                <th className="px-4 py-2.5">Stock</th>
                <th className="px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} className="border-t border-ink-100 dark:border-ink-800">
                  <td className="flex items-center gap-3 px-4 py-2.5">
                    <img src={p.images?.[0]?.url} alt="" className="h-9 w-9 rounded object-cover" />
                    <span className="max-w-[200px] truncate">{p.name}</span>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs">{p.sku}</td>
                  <td className="px-4 py-2.5 font-mono">₹{p.price}</td>
                  <td className="px-4 py-2.5">
                    <span className={p.totalStock <= p.lowStockThreshold ? "font-medium text-berry" : ""}>
                      {p.totalStock ?? p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-3">
                      <Link to={`/admin/products/${p._id}/edit`} className="text-ink-400 hover:text-marigold-600">
                        <FaPen size={13} />
                      </Link>
                      <button onClick={() => handleDelete(p._id)} className="text-ink-400 hover:text-berry">
                        <FaTrash size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-ink-400">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
