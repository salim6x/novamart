import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";

const FAQS = [
  { q: "How long does delivery take?", a: "Most orders arrive within 3–5 business days, depending on your location." },
  { q: "What payment methods do you accept?", a: "We accept cards, UPI, and netbanking via Razorpay, plus Cash on Delivery." },
  { q: "Can I return an item?", a: "Yes — once your order is marked delivered, you can request a return from your order details page." },
  { q: "How do I track my order?", a: "Go to Orders in your account menu and open the order to see its tracking timeline." },
  { q: "Do you ship internationally?", a: "Currently we ship within India only. International shipping is coming soon." },
];

const FAQ = () => {
  const [open, setOpen] = useState(null);

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="font-display text-3xl font-bold">Frequently asked questions</h1>
      <div className="mt-8 divide-y divide-ink-100">
        {FAQS.map((f, i) => (
          <div key={i} className="py-4">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-center justify-between text-left font-display font-medium"
            >
              {f.q}
              <FaChevronDown className={`transition ${open === i ? "rotate-180" : ""}`} size={12} />
            </button>
            {open === i && <p className="mt-2 text-sm text-ink-400">{f.a}</p>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQ;
