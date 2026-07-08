import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaTrash, FaPen, FaPlus } from "react-icons/fa";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const emptyForm = { name: "", description: "" };

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    const { data } = await api.get("/categories");
    setCategories(data.categories);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        toast.success("Category updated.");
      } else {
        await api.post("/categories", form);
        toast.success("Category created.");
      }
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save category.");
    }
  };

  const handleEdit = (c) => {
    setEditingId(c._id);
    setForm({ name: c.name, description: c.description || "" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    await api.delete(`/categories/${id}`);
    toast.success("Category deleted.");
    load();
  };

  if (loading) return <Loader full />;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Categories</h1>

      <form onSubmit={handleSubmit} className="card mt-5 flex flex-wrap items-end gap-3 p-4">
        <div className="flex-1 min-w-[160px]">
          <label className="mb-1 block text-xs text-ink-400">Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="input" />
        </div>
        <div className="flex-[2] min-w-[220px]">
          <label className="mb-1 block text-xs text-ink-400">Description</label>
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" />
        </div>
        <button type="submit" className="btn-primary !py-2.5">
          <FaPlus size={12} /> {editingId ? "Update" : "Add"}
        </button>
        {editingId && (
          <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} className="btn-secondary !py-2.5">
            Cancel
          </button>
        )}
      </form>

      <div className="mt-5 space-y-2">
        {categories.map((c) => (
          <div key={c._id} className="card flex items-center justify-between p-3.5">
            <div>
              <p className="font-display text-sm font-medium">{c.name}</p>
              {c.description && <p className="text-xs text-ink-400">{c.description}</p>}
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleEdit(c)} className="text-ink-400 hover:text-marigold-600">
                <FaPen size={13} />
              </button>
              <button onClick={() => handleDelete(c._id)} className="text-ink-400 hover:text-berry">
                <FaTrash size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminCategories;
