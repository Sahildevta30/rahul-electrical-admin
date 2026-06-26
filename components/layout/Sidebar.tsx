"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const menu = [
  { label: "Dashboard",  href: "/dashboard",         icon: "📊" },
  { label: "Products",   href: "/products/list",     icon: "📦" },
  { label: "Categories", href: "/categories",        icon: "🗂️" },
  { label: "Inventory",  href: "/inventory",         icon: "🏭" },
  { label: "Orders",     href: "/orders",            icon: "🛒" },
  { label: "Bookings",   href: "/bookings",          icon: "🔧" },
  { label: "Customers",  href: "/customers",         icon: "👥" },
  { label: "Reviews",    href: "/reviews",           icon: "⭐" },
  { label: "Settings",   href: "/settings",          icon: "⚙️" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const logout = () => {
    localStorage.removeItem("admin_token");
    router.push("/login");
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-gray-900 text-white flex flex-col z-50">
      <div className="p-5 border-b border-gray-700">
        <h1 className="font-bold text-lg leading-tight">⚡ Rahul Electrical</h1>
        <p className="text-xs text-gray-400 mt-1">Admin Panel</p>
      </div>

      <nav className="flex-1 p-3 overflow-y-auto">
        {menu.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm transition-colors ${
                active
                  ? "bg-yellow-500 text-gray-900 font-semibold"
                  : "text-gray-300 hover:bg-gray-800"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-gray-700">
        <button
          onClick={logout}
          className="w-full text-left px-3 py-2 text-sm text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
        >
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}
