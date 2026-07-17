import React, { useState, useEffect } from 'react';
import { Link, Links, useLocation, useNavigate } from 'react-router-dom';
import { User, ShoppingCart, Heart, Search, Sparkles, Menu, X, PowerOff } from 'lucide-react';
import { useCart } from '../../context/Cartcontext';


function Header  ({ setShowLogin })  {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { getTotalItems } = useCart();
  const cartCount = getTotalItems();
  const token = sessionStorage.getItem("token")
  const navigate = useNavigate()

  const handleLogout = ()=>{
    sessionStorage.clear("token")
    sessionStorage.clear("user")
    navigate('/login')
  }

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'HOME', path: '/' },
    { name: 'PRODUCTS', path: '/products' },
    { name: 'BEAUTICIANS', path: '/beauticians' },
    { name: 'CONTACT', path: '/contact' }
  ];

  const handleMobileMenuClick = () => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <>
    
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-white shadow-lg' : 'bg-white/95 backdrop-blur-sm'
    }`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link 
            to="/"
            className="flex items-center space-x-2 cursor-pointer group"
          >
            <Sparkles className="w-8 h-8 text-pink-500 group-hover:rotate-12 transition-transform" />
            <span className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              LuXora
            </span>
          </Link>
          
          {/* Desktop Navigation - Clean Links */}
          <nav className="hidden md:flex space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-semibold tracking-wide transition-all relative group ${
                  isActive(link.path)
                    ? 'text-pink-500'
                    : 'text-gray-700 hover:text-pink-500'
                }`}
              >
                {link.name}
                <span className={`absolute -bottom-1 left-0 w-full h-0.5 bg-pink-500 transform transition-transform ${
                  isActive(link.path) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                }`}></span>
              </Link>
            ))}
          </nav>

          {/* Right Icons */}
          <div className="flex items-center space-x-4">
            <button className="p-2 hover:bg-pink-50 rounded-full transition-colors">
              <Search className="w-5 h-5 text-gray-700" />
            </button>
            <button className="p-2 hover:bg-pink-50 rounded-full transition-colors">
              <Heart className="w-5 h-5 text-gray-700" />
            </button>
            <Link to={'/productcart'}>
              <button className="p-2 hover:bg-pink-50 rounded-full transition-colors relative">
                <ShoppingCart className="w-5 h-5 text-gray-700" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>
            </Link>
           <Link to={'/login'}>
             {
             !token ?
              <button 
                onClick={() => setShowLogin(true)}
                className="p-2 hover:bg-pink-50 rounded-full transition-colors" >
                <User className="w-5 h-5 text-gray-700" />
              </button>:
              <button 
                onClick={handleLogout}
                className="p-2 hover:bg-pink-50 rounded-full transition-colors" >
                <PowerOff className="w-5 h-5 text-gray-700" />
              </button>
              }
           </Link>
            
            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 hover:bg-pink-50 rounded-full transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={handleMobileMenuClick}
                className={`block w-full text-left px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive(link.path)
                    ? 'text-pink-500 bg-pink-50'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
    </>
  );
};

export default Header;