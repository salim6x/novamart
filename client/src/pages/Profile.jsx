import { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const emptyAddress = { label: "Home", line1: "", line2: "", city: "", state: "", postalCode: "", country: "India", phone: "", isDefault: false };

const Profile = () => {
  const { user, refreshMe } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [newAddress, setNewAddress] = useState(emptyAddress);
  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [savingProfile, setSavingProfile] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put("/users/me", { name, phone });
      await refreshMe();
      toast.success("Profile updated.");
    } finally {
      setSavingProfile(false);
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    const { data } = await api.post("/users/me/addresses", newAddress);
    setAddresses(data.addresses);
    setNewAddress(emptyAddress);
    toast.success("Address saved.");
  };

  const deleteAddress = async (id) => {
    const { data } = await api.delete(`/users/me/addresses/${id}`);
    setAddresses(data.addresses);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">My profile</h1>

      <form onSubmit={saveProfile} className="card mt-6 space-y-3 p-5">
        <h2 className="font-display text-sm font-semibold">Basic info</h2>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
        <input className="input" value={user?.email} disabled />
        <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" />
        <button disabled={savingProfile} className="btn-primary">
          {savingProfile ? "Saving..." : "Save changes"}
        </button>
      </form>

      <div className="card mt-6 p-5">
        <h2 className="font-display text-sm font-semibold">Saved addresses</h2>
        <div className="mt-3 space-y-3">
          {addresses.map((a) => (
            <div key={a._id} className="flex items-start justify-between rounded-md border border-ink-100 p-3 text-sm">
              <div>
                <p className="font-medium">{a.label} {a.isDefault && <span className="ticket !text-[10px]">Default</span>}</p>
                <p className="text-ink-400">{a.line1}, {a.city}, {a.state} {a.postalCode}</p>
                <p className="text-ink-400">{a.phone}</p>
              </div>
              <button onClick={() => deleteAddress(a._id)} className="text-berry text-xs">Remove</button>
            </div>
          ))}
        </div>

        <form onSubmit={addAddress} className="mt-4 grid gap-2 sm:grid-cols-2">
          <input required placeholder="Label (Home, Work)" className="input sm:col-span-2" value={newAddress.label}
            onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })} />
          <input required placeholder="Address line 1" className="input sm:col-span-2" value={newAddress.line1}
            onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })} />
          <input required placeholder="City" className="input" value={newAddress.city}
            onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
          <input required placeholder="State" className="input" value={newAddress.state}
            onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
          <input required placeholder="Postal code" className="input" value={newAddress.postalCode}
            onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} />
          <input required placeholder="Phone" className="input" value={newAddress.phone}
            onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} />
          <button className="btn-secondary sm:col-span-2">Add address</button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
