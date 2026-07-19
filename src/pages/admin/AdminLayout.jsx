import { NavLink, Outlet } from 'react-router-dom';
import { CubeIcon, TruckIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';

export default function AdminLayout() {
  const links = [
    { to: '/admin/products', label: 'Products', icon: CubeIcon },
    { to: '/admin/orders', label: 'Orders', icon: TruckIcon },
    { to: '/admin/wallet', label: 'Wallet Credit', icon: CurrencyDollarIcon },
  ];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="w-56 bg-gray-900 text-white shrink-0">
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Admin</h2>
        </div>
        <nav className="p-2 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition
                ${isActive ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`
              }
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 bg-gray-50 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
