import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingCartIcon, HeartIcon, UserIcon } from '@heroicons/react/24/outline';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="text-xl font-bold text-indigo-600 tracking-tight">
            ShopFlow
          </Link>

          {/* Navigation links */}
          <div className="flex items-center gap-1 sm:gap-2">
            {user ? (
              <>
                <NavLink to="/">Shop</NavLink>
                <NavLink to="/orders">Orders</NavLink>
                <NavLink to="/wallet">Wallet</NavLink>
                {isAdmin && (
                  <NavLink to="/admin/products" className="!text-amber-700">
                    Admin
                  </NavLink>
                )}
                <Link to="/wishlist" className="p-2 text-gray-600 hover:text-indigo-600 transition" aria-label="Wishlist">
                  <HeartIcon className="w-5 h-5" />
                </Link>
                <Link to="/cart" className="p-2 text-gray-600 hover:text-indigo-600 transition" aria-label="Cart">
                  <ShoppingCartIcon className="w-5 h-5" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="ml-2 px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login">Login</NavLink>
                <Link
                  to="/signup"
                  className="px-4 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ to, children, className = '' }) {
  return (
    <Link
      to={to}
      className={`px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition ${className}`}
    >
      {children}
    </Link>
  );
}
