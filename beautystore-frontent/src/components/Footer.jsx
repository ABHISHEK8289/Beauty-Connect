import React from 'react';
import { Sparkles, Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white mt-20">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Sparkles className="w-8 h-8 text-pink-400" />
              <span className="text-2xl font-bold">LuXora</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              Your one-stop destination for premium beauty products and professional beautician services. Enhancing natural beauty since 2024.
            </p>
            <div className="flex space-x-3">
              <button className="w-10 h-10 bg-gray-700 hover:bg-pink-500 rounded-full flex items-center justify-center transition-all hover:scale-110">
                <Facebook className="w-5 h-5" />
              </button>
              <button className="w-10 h-10 bg-gray-700 hover:bg-pink-500 rounded-full flex items-center justify-center transition-all hover:scale-110">
                <Instagram className="w-5 h-5" />
              </button>
              <button className="w-10 h-10 bg-gray-700 hover:bg-pink-500 rounded-full flex items-center justify-center transition-all hover:scale-110">
                <Twitter className="w-5 h-5" />
              </button>
              <button className="w-10 h-10 bg-gray-700 hover:bg-pink-500 rounded-full flex items-center justify-center transition-all hover:scale-110">
                <Youtube className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-pink-400">Quick Links</h3>
            <ul className="space-y-2 text-gray-400 text-sm">
              {['About Us', 'Shop Products', 'Find Beauticians', 'Blog & Tips', 'Careers', 'Become a Partner'].map((link) => (
                <li key={link}>
                  <a href="#" className="hover:text-pink-400 transition-colors hover:translate-x-1 inline-block">
                    → {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-pink-400">Customer Service</h3>
            <ul className="space-y-2 text-gray-400 text-sm">
              {['Contact Us', 'Track Order', 'Returns & Refunds', 'Shipping Info', 'FAQs', 'Privacy Policy', 'Terms & Conditions'].map((link) => (
                <li key={link}>
                  <a href="#" className="hover:text-pink-400 transition-colors hover:translate-x-1 inline-block">
                    → {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-pink-400">Get In Touch</h3>
            <div className="space-y-3 text-gray-400 text-sm mb-4">
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 mt-1 text-pink-400" />
                <span>123 Beauty Street, Fashion District, NY 10001</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-pink-400" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-pink-400" />
                <span>hello@glowhub.com</span>
              </div>
            </div>
            
            <h4 className="font-semibold mb-2">Newsletter</h4>
            <p className="text-gray-400 text-xs mb-3">Subscribe for exclusive offers!</p>
            <div className="flex">
              <input 
                type="email" 
                placeholder="Your email" 
                className="flex-1 px-4 py-2 bg-gray-700 text-white text-sm rounded-l-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
              <button className="px-4 py-2 bg-pink-500 hover:bg-pink-600 rounded-r-lg transition-colors font-semibold text-sm">
                Join
              </button>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="border-t border-gray-700 mt-8 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <p className="text-gray-400 text-sm mb-2">Accepted Payment Methods:</p>
              <div className="flex space-x-2">
                {['VISA', 'MC', 'AMEX', 'PAYPAL', 'GPay'].map((method) => (
                  <div key={method} className="px-3 py-1 bg-gray-700 rounded text-xs font-semibold">
                    {method}
                  </div>
                ))}
              </div>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-sm">
                &copy; 2025 GlowHub. All rights reserved.
              </p>
              <p className="text-gray-500 text-xs mt-1">
                Made with ❤️ for beauty enthusiasts worldwide
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;