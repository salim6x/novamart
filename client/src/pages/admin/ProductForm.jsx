import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const emptyForm = {
  name: "",
  description: "",
  brand: "",
  category: "",
  price: "",
  compareAtPrice: "",
  sku: "",
  stock: 0,
  lowStockThreshold: 5,
  isFeatured: false,
  isBestSeller: false,
  isNewArrival: true,
};

const ProductForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data.categories));
  }, []);

  // Products are normally fetched by slug on the storefront. For editing, we pull
  // from the admin product list (capped at 50) and find the matching id.
  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      const { data } = await api.get("/products", { params: { limit: 50 } });
      const found = data.products.find((p) => p._id === id);
      if (found) {
        setForm({
          name: found.name,
          description: found.description,
          brand: found.brand,
          category: found.category?._id || found.category,
          price: found.price,
          compareAtPrice: found.compareAtPrice || "",
          sku: found.sku,
          stock: found.stock,
          lowStockThreshold: found.lowStockThreshold,
          isFeatured: found.isFeatured,
          isBestSeller: found.isBestSeller,
          isNewArrival: found.isNewArrival,
        });
      }
      setLoading(false);
    })();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => fd.append(key, value));
      images.forEach((file) => fd.append("images", file));

      if (isEdit) {
        await api.put(`/products/${id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Product updated.");
      } else {
        await api.post("/products", fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Product created.");
      }
      navigate("/admin/products");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader full />;

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-semibold">{isEdit ? "Edit product" : "Add product"}</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input name="name" value={form.name} onChange={handleChange} placeholder="Product name" required className="input" />
        <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" required rows={4} className="input" />

        <div className="grid gap-3 sm:grid-cols-2">
          <input name="brand" value={form.brand} onChange={handleChange} placeholder="Brand" className="input" />
          <select name="category" value={form.category} onChange={handleChange} required className="input">
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="Price (₹)" required className="input" />
          <input name="compareAtPrice" type="number" value={form.compareAtPrice} onChange={handleChange} placeholder="Compare-at price (optional)" className="input" />
          <input name="sku" value={form.sku} onChange={handleChange} placeholder="SKU" required disabled={isEdit} className="input disabled:opacity-60" />
          <input name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="Stock" required className="input" />
          <input name="lowStockThreshold" type="number" value={form.lowStockThreshold} onChange={handleChange} placeholder="Low-stock alert threshold" className="input" />
        </div>

        <div>
          <label className="mb-1 block text-sm text-ink-400">Product images</label>
          <input type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files))} className="input" />
        </div>

        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={handleChange} /> Featured
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isBestSeller" checked={form.isBestSeller} onChange={handleChange} /> Best seller
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isNewArrival" checked={form.isNewArrival} onChange={handleChange} /> New arrival
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? "Saving..." : isEdit ? "Save changes" : "Create product"}
          </button>
          <button type="button" onClick={() => navigate("/admin/products")} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
