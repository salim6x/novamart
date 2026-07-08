import { useState } from "react";
import { toast } from "react-toastify";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success("Message sent. We'll get back to you within 24 hours.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-3xl font-bold">Contact us</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Your name" className="input" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input required type="email" placeholder="Email" className="input" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <textarea required placeholder="Message" className="input min-h-32" value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <button className="btn-primary">Send message</button>
        </form>
        <div className="overflow-hidden rounded-lg border border-ink-100">
          <iframe
            title="NovaMart location"
            src="https://maps.google.com/maps?q=New%20Delhi&t=&z=13&ie=UTF8&iwloc=&output=embed"
            className="h-full w-full min-h-[280px]"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
};

export default Contact;
