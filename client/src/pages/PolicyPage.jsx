import { useParams } from "react-router-dom";

const CONTENT = {
  privacy: {
    title: "Privacy Policy",
    body: "We collect only what's needed to process your orders and improve your experience — your name, address, and order history. We never sell your data to third parties. You can request a copy or deletion of your data at any time by contacting support.",
  },
  terms: {
    title: "Terms & Conditions",
    body: "By using NovaMart, you agree to purchase products for personal, non-commercial use, to provide accurate account information, and to comply with applicable laws. Prices and availability are subject to change without notice.",
  },
  shipping: {
    title: "Shipping Policy",
    body: "Orders are processed within 1–2 business days. Standard delivery takes 3–5 business days. Orders above ₹999 ship free; orders below that carry a flat ₹49 shipping fee.",
  },
  returns: {
    title: "Return & Refund Policy",
    body: "Items can be returned within 7 days of delivery if unused and in original packaging. Once approved, refunds are processed to your original payment method within 5–7 business days. Cash on Delivery refunds are issued via bank transfer.",
  },
};

const PolicyPage = () => {
  const { type } = useParams();
  const page = CONTENT[type] || { title: "Policy", body: "This policy is coming soon." };

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="font-display text-3xl font-bold">{page.title}</h1>
      <p className="mt-4 leading-relaxed text-ink-600 dark:text-ink-200">{page.body}</p>
    </div>
  );
};

export default PolicyPage;
