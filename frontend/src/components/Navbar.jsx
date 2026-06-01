import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiMenu,
  FiX,
  FiUser,
  FiLogOut,
  FiShoppingBag,
  FiHeart,
  FiDollarSign,
  FiPackage,
  FiSettings,
  FiGrid,
} from 'react-icons/fi';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center">
                <span className="text-white font-display font-bold text-xl">G</span>
              </div>
              <span className="font-display text-2xl font-bold text-gray-900">
                GoingThrice
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/products"
              className="text-gray-600 hover:text-primary-500 font-medium transition-colors"
            >
              Browse
            </Link>
            {isAuthenticated && (
              <Link
                to="/sell"
                className="text-gray-600 hover:text-primary-500 font-medium transition-colors"
              >
                Sell Item
              </Link>
            )}
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                {/* Wallet Balance */}
                <Link
                  to="/wallet"
                  className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition-colors"
                >
                  <FiDollarSign className="text-primary-500" />
                  <div className="text-sm">
                    <span className="text-gray-500">Available:</span>
                    <span className="font-semibold text-gray-900 ml-1">
                      ₹{user?.wallet?.available?.toLocaleString() || 0}
                    </span>
                  </div>
                </Link>

                {/* User Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center space-x-2 text-gray-700 hover:text-primary-500"
                  >
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <FiUser className="text-primary-600" />
                    </div>
                    <span className="font-medium">{user?.name?.split(' ')[0]}</span>
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg py-2 border animate-fadeIn z-50">
                      <div className="px-4 py-2 border-b">
                        <p className="font-medium text-gray-900">{user?.name}</p>
                        <p className="text-sm text-gray-500">{user?.email}</p>
                      </div>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-100 block w-full"
                        >
                          <FiGrid />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}

                      <Link
                        to="/my-bids"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-100 block w-full"
                      >
                        <FiShoppingBag />
                        <span>My Bids</span>
                      </Link>

                      <Link
                        to="/my-listings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-100 block w-full"
                      >
                        <FiPackage />
                        <span>My Listings</span>
                      </Link>

                      <Link
                        to="/watchlist"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-100 block w-full"
                      >
                        <FiHeart />
                        <span>Watchlist</span>
                      </Link>

                      <Link
                        to="/exchanges"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-100 block w-full"
                      >
                        <FiDollarSign />
                        <span>Exchanges</span>
                      </Link>

                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-100 block w-full"
                      >
                        <FiSettings />
                        <span>Profile</span>
                      </Link>

                      <div className="border-t mt-2 pt-2">
                        <button
                          onClick={() => {
                            setDropdownOpen(false);
                            handleLogout();
                          }}
                          className="flex items-center space-x-3 px-4 py-2 text-red-600 hover:bg-gray-100 w-full text-left"
                        >
                          <FiLogOut />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-primary-500 font-medium"
                >
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-600 hover:text-primary-500"
            >
              {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden bg-white border-t animate-fadeIn">
          <div className="px-4 py-4 space-y-3">
            <Link
              to="/products"
              onClick={() => setIsOpen(false)}
              className="block text-gray-600 hover:text-primary-500 font-medium"
            >
              Browse
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/sell"
                  onClick={() => setIsOpen(false)}
                  className="block text-gray-600 hover:text-primary-500 font-medium"
                >
                  Sell Item
                </Link>
                <Link
                  to="/wallet"
                  onClick={() => setIsOpen(false)}
                  className="block text-gray-600 hover:text-primary-500 font-medium"
                >
                  Wallet (₹{user?.wallet?.available?.toLocaleString() || 0})
                </Link>
                <Link
                  to="/my-bids"
                  onClick={() => setIsOpen(false)}
                  className="block text-gray-600 hover:text-primary-500 font-medium"
                >
                  My Bids
                </Link>
                <Link
                  to="/exchanges"
                  onClick={() => setIsOpen(false)}
                  className="block text-gray-600 hover:text-primary-500 font-medium"
                >
                  Exchanges
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setIsOpen(false)}
                    className="block text-primary-500 font-medium"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                  className="block text-red-600 font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="block text-gray-600 hover:text-primary-500 font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="block btn-primary text-center"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Click outside to close dropdown */}
      {dropdownOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setDropdownOpen(false)}
        />
      )}
    </nav>
  );
};

export default Navbar;
