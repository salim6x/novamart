import { NavLink, Outlet } from "react-router-dom";
import { FaChartBar, FaBoxOpen, FaTags, FaClipboardList, FaUsers } from "react-icons/fa";

const links = [
  { to: "/admin", label: "Dashboard", icon: FaChartBar, end: true },
  { to: "/admin/products", label: "Products", icon: FaBoxOpen },
  { to: "/admin/categories", label: "Categories", icon: FaTags },
  { to: "/admin/orders", label: "Orders", icon: FaClipboardList },
  { to: "/admin/customers", label: "Customers", icon: FaUsers },
];

const AdminLayout = () => {
  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-8">
      <aside className="hidden w-56 shrink-0 md:block">
        <p className="mb-4 px-2 font-display text-lg font-bold">
          Nova<span className="text-marigold">Mart</span> <span className="text-sm font-normal text-ink-400">Admin</span>
        </p>
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition ${
                  isActive ? "bg-ink-900 text-paper" : "text-ink-600 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800"
                }`
              }
            >
              <Icon size={14} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
