import React, { useState } from 'react';
import { Sparkles, LogIn, Award, Menu, X, Home, Search, Phone, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';


function BHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      {/* Top Bar */}
 

      {/* Main Navigation */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Beautify
              </h1>
              <p className="text-xs text-gray-500">Your Beauty Partner</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            <a href="/" className="text-gray-700 hover:text-pink-600 font-medium transition-colors flex items-center gap-2">
              <Home className="w-4 h-4" />
              Home
            </a>
            <a href="/products" className="text-gray-700 hover:text-pink-600 font-medium transition-colors">
              Products
            </a>
           
          
            <a href="/contact" className="text-gray-700 hover:text-pink-600 font-medium transition-colors">
              Contact
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="hidden lg:flex items-center gap-3">
          <Link to={'/blogin'}>
              <button className="flex items-center gap-2 px-5 py-2.5 text-pink-600 font-semibold rounded-lg hover:bg-pink-50 transition-all border-2 border-pink-600">
                <LogIn className="w-4 h-4" />
                Beautician Login
              </button>
          </Link>
           <Link to={'/registration'}>
              <button className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-pink-600 to-purple-600 text-white font-semibold rounded-lg hover:from-pink-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg">
                <Award className="w-4 h-4" />
                Register as Beautician
              </button>
           </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden p-2 text-gray-700 hover:text-pink-600 transition-colors"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden mt-4 pb-4 border-t pt-4">
            <nav className="flex flex-col gap-3">
              <div className="flex flex-col gap-2 mt-2">
                <button className="flex items-center justify-center gap-2 px-5 py-2.5 text-pink-600 font-semibold rounded-lg hover:bg-pink-50 transition-all border-2 border-pink-600">
                  <LogIn className="w-4 h-4" />
                  Beautician Login
                </button>
               <Link to={'/registration'}>
                  <button className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-pink-600 to-purple-600 text-white font-semibold rounded-lg hover:from-pink-700 hover:to-purple-700 transition-all shadow-md">
                    <Award className="w-4 h-4" />
                    Register as Beautician
                  </button>
               </Link>
              </div>
            </nav>
          </div>
        )}
      </div>

      {/* Search Bar (Optional - Can be shown/hidden based on page) */}
   
    </header>
  );
}

export default BHeader;