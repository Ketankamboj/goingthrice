import { Link } from 'react-router-dom';
import { FiFacebook, FiTwitter, FiInstagram, FiMail, FiPhone } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-secondary-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center">
                <span className="text-white font-display font-bold text-xl">G</span>
              </div>
              <span className="font-display text-2xl font-bold">GoingThrice</span>
            </div>
            <p className="text-gray-400 max-w-md">
              Discover unique antique treasures from verified sellers. Bid with confidence
              on authentic collectibles and rare finds.
            </p>
            <div className="flex space-x-4 mt-6">
              <a href="#" className="text-gray-400 hover:text-primary-500 transition-colors">
                <FiFacebook size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary-500 transition-colors">
                <FiTwitter size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary-500 transition-colors">
                <FiInstagram size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/products" className="text-gray-400 hover:text-primary-500 transition-colors">
                  Browse Auctions
                </Link>
              </li>
              <li>
                <Link to="/sell" className="text-gray-400 hover:text-primary-500 transition-colors">
                  Sell an Item
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-gray-400 hover:text-primary-500 transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-primary-500 transition-colors">
                  How It Works
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-center space-x-3 text-gray-400">
                <FiMail />
                <span>support@goingthrice.com</span>
              </li>
              <li className="flex items-center space-x-3 text-gray-400">
                <FiPhone />
                <span>+91 1800-XXX-XXXX</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} GoingThrice. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
