import React, { useState, useEffect } from 'react';
import { Star, MapPin, Clock, Award, Heart, Filter, Search, Calendar, DollarSign, X, Home, Building2, LogIn, RefreshCw, Lock, User, Briefcase, Mail, Phone } from 'lucide-react';
import { getApprovedBeauticiansAPI } from '../services/allAPI';
import serverURL from '../services/serverURL';
import BHeader from './bcomponents/Bheader';
import { Link, useNavigate } from 'react-router-dom';

// =================== SERVER URL CONFIGURATION ===================
const SERVER_URL = serverURL;

function Beautician() {
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedBeautician, setSelectedBeautician] = useState(null);
  const [beauticians, setBeauticians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState(null);

  const services = [
    { id: 'all', name: 'All Services', icon: '✨' },
    { id: 'facial', name: 'Facial', icon: '🧖‍♀️' },
    { id: 'haircut', name: 'Hair Cut & Style', icon: '💇‍♀️' },
    { id: 'makeup', name: 'Makeup', icon: '💄' },
    { id: 'manicure', name: 'Manicure & Pedicure', icon: '💅' },
    { id: 'spa', name: 'Spa Treatments', icon: '🧘‍♀️' }
  ];

  const locations = ['All Locations', ...new Set(beauticians.map(b => b.location))];

  // Check login status and get user info
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Fetch beauticians on component mount
  useEffect(() => {
    fetchBeauticians();
  }, []);

  // Function to check authentication status
  const checkAuthStatus = () => {
    const token = sessionStorage.getItem('token') || localStorage.getItem('token');
    const user = sessionStorage.getItem('user') || localStorage.getItem('user');
    
    if (token) {
      setIsLoggedIn(true);
      if (user) {
        try {
          setUserInfo(JSON.parse(user));
        } catch (e) {
          console.error('Error parsing user info:', e);
        }
      }
    } else {
      setIsLoggedIn(false);
      setUserInfo(null);
    }
  };

  const fetchBeauticians = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching beauticians...'); // Debug log
      const response = await getApprovedBeauticiansAPI();
      console.log('API Response:', response); // Debug log
      
      // Handle different response formats
      if (response && response.data) {
        if (response.data.success) {
          const beauticiansData = response.data.data || [];
          setBeauticians(beauticiansData);
          console.log(`✅ Successfully loaded ${beauticiansData.length} beauticians`);
        } else {
          throw new Error(response.data.message || 'Failed to load beauticians');
        }
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err) {
      console.error('❌ Error fetching beauticians:', err);
      setError(err.message || 'Failed to load beauticians. Please try again later.');
      setBeauticians([]);
    } finally {
      setLoading(false);
    }
  };

  // =================== GET PROFILE IMAGE ===================
  const getProfileImage = (beautician) => {
    if (beautician.profilepic && beautician.profilepic.trim() !== '') {
      return `${SERVER_URL}/uploads/${beautician.profilepic}`;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(beautician.fullName)}&size=400&background=ec4899&color=fff`;
  };

  // =================== GET PORTFOLIO IMAGE ===================
  const getPortfolioImage = (filename) => {
    if (filename && filename.trim() !== '') {
      return `${SERVER_URL}/uploads/${filename}`;
    }
    return null;
  };

  // =================== FILTERING LOGIC ===================
  const filteredBeauticians = beauticians.filter(b => {
    const matchesService = selectedService === 'all' || 
      (b.services && b.services.some(s => s.toLowerCase().includes(selectedService.toLowerCase())));
    
    const matchesSearch = b.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         (b.specialty && b.specialty.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         (b.bio && b.bio.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesLocation = selectedLocation === 'all' || selectedLocation === 'All Locations' || 
                           b.location === selectedLocation;
    
    return matchesService && matchesSearch && matchesLocation;
  });

  const handlePriceFilter = (range) => {
    if (priceFilter.includes(range)) {
      setPriceFilter(priceFilter.filter(r => r !== range));
    } else {
      setPriceFilter([...priceFilter, range]);
    }
  };

  // =================== ENHANCED BOOKING HANDLER WITH AUTH CHECK ===================
  const handleBookingClick = (beautician) => {
    // Re-check authentication status before allowing booking
    const token = sessionStorage.getItem('token') || localStorage.getItem('token');
    
    if (!token || !isLoggedIn) {
      setSelectedBeautician(beautician);
      setShowLoginModal(true);
      return;
    }

    // Verify token is still valid (basic check)
    try {
      // If you're using JWT, you can add JWT expiration check here
      setSelectedBeautician(beautician);
      setShowBookingModal(true);
    } catch (error) {
      console.error('Authentication error:', error);
      setShowLoginModal(true);
    }
  };

  // =================== PROFILE MODAL HANDLER ===================
  const handleViewProfile = (beautician) => {
    setSelectedBeautician(beautician);
    setShowProfileModal(true);
  };

  const handleBookingTypeSelection = (bookingType) => {
    // Final auth check before navigation
    const token = sessionStorage.getItem('token') || localStorage.getItem('token');
    
    if (!token) {
      setShowLoginModal(true);
      return;
    }

    navigate('/beautician-booking', {
      state: {
        beautician: selectedBeautician,
        bookingType: bookingType
      }
    });
  };

  const handleLoginRedirect = () => {
    navigate('/login', {
      state: {
        from: '/beautician',
        redirectAfterLogin: true,
        selectedBeautician: selectedBeautician // Pass beautician info to redirect back after login
      }
    });
  };

  // =================== PROFILE MODAL ===================
  const ProfileModal = () => {
    if (!showProfileModal || !selectedBeautician) return null;

    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        {/* Animated Background - Same as main page */}
        <div className="fixed inset-0 bg-gradient-to-br from-pink-50 via-purple-50 to-pink-50">
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-20 left-10 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
            <div className="absolute top-40 right-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
          </div>
        </div>

        {/* Modal Content */}
        <div className="relative min-h-screen flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl max-w-4xl w-full my-8 relative animate-fadeIn max-h-[90vh] overflow-y-auto shadow-2xl">
          {/* Close Button */}
          <button
            onClick={() => setShowProfileModal(false)}
            className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow-lg text-gray-600 hover:text-gray-800 hover:bg-gray-100 transition-all"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Header Section with Profile Image */}
          <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-8 rounded-t-2xl">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <img
                src={getProfileImage(selectedBeautician)}
                alt={selectedBeautician.fullName}
                className="w-32 h-32 rounded-full border-4 border-white shadow-xl object-cover"
              />
              <div className="text-white text-center md:text-left flex-1">
                <h2 className="text-3xl font-bold mb-2">{selectedBeautician.fullName}</h2>
                <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                  <Award className="w-5 h-5" />
                  <span className="text-lg">{selectedBeautician.specialty || 'Beauty Specialist'}</span>
                </div>
                <div className="flex items-center justify-center md:justify-start gap-1 mb-2">
                  <Star className="w-5 h-5 fill-yellow-300 text-yellow-300" />
                  <span className="font-semibold">{selectedBeautician.rating || 4.5}</span>
                  <span className="text-pink-100">({selectedBeautician.reviewCount || 0} reviews)</span>
                </div>
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <MapPin className="w-5 h-5" />
                  <span>{selectedBeautician.location}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-8">
            {/* About Section */}
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <User className="w-6 h-6 text-pink-500" />
                About
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {selectedBeautician.bio || 'Passionate beauty professional dedicated to helping clients look and feel their best.'}
              </p>
            </div>

            {/* Contact Information */}
            <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedBeautician.email && (
                <div className="flex items-center gap-3 p-4 bg-pink-50 rounded-lg">
                  <Mail className="w-5 h-5 text-pink-500" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-semibold text-gray-800">{selectedBeautician.email}</p>
                  </div>
                </div>
              )}
              {selectedBeautician.phone && (
                <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg">
                  <Phone className="w-5 h-5 text-purple-500" />
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="font-semibold text-gray-800">{selectedBeautician.phone}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Services Offered */}
            {selectedBeautician.services && selectedBeautician.services.length > 0 && (
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Briefcase className="w-6 h-6 text-pink-500" />
                  Services Offered
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedBeautician.services.map((service, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-gradient-to-r from-pink-100 to-purple-100 text-pink-700 font-semibold rounded-full text-sm"
                    >
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Availability */}
            {selectedBeautician.availability && selectedBeautician.availability.length > 0 && (
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Clock className="w-6 h-6 text-pink-500" />
                  Availability
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedBeautician.availability.map((day, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-green-100 text-green-700 font-semibold rounded-lg text-sm"
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Portfolio Section */}
            {selectedBeautician.portfolio && selectedBeautician.portfolio.length > 0 && (
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Award className="w-6 h-6 text-pink-500" />
                  Portfolio
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {selectedBeautician.portfolio.map((work, index) => {
                    const imageUrl = getPortfolioImage(work);
                    if (!imageUrl) return null;
                    
                    return (
                      <div
                        key={index}
                        className="relative aspect-square rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                      >
                        <img
                          src={imageUrl}
                          alt={`Portfolio work ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/400x400?text=Portfolio+Work';
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pricing */}
            {selectedBeautician.pricing && (
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <DollarSign className="w-6 h-6 text-pink-500" />
                  Pricing
                </h3>
                <div className="bg-gradient-to-r from-pink-50 to-purple-50 p-6 rounded-lg">
                  <p className="text-3xl font-bold text-pink-600">
                    ₹{selectedBeautician.pricing.min} - ₹{selectedBeautician.pricing.max}
                  </p>
                  <p className="text-gray-600 mt-2">Per session</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowProfileModal(false);
                  handleBookingClick(selectedBeautician);
                }}
                className={`flex-1 py-4 font-semibold rounded-lg transition-all flex items-center justify-center gap-2 ${
                  isLoggedIn
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:shadow-lg hover:scale-105'
                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                }`}
              >
                {isLoggedIn ? (
                  <>
                    <Calendar className="w-5 h-5" />
                    Book Appointment
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5" />
                    Login to Book
                  </>
                )}
              </button>
              <button
                onClick={() => setShowProfileModal(false)}
                className="flex-1 sm:flex-none px-8 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
          </div>
        </div>
      </div>
    );
  };

  // =================== LOGIN MODAL ===================
  const LoginModal = () => {
    if (!showLoginModal) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center relative animate-fadeIn">
          <button
            onClick={() => setShowLoginModal(false)}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-10 h-10 text-pink-600" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Login Required</h2>
          <p className="text-gray-600 mb-2">You need to be logged in to book an appointment with</p>
          <p className="text-lg font-semibold text-pink-600 mb-2">
            {selectedBeautician?.fullName}
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Create an account or login to access booking features
          </p>

          <div className="space-y-3">
            <button
              onClick={handleLoginRedirect}
              className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              Login to Continue
            </button>
            <button
              onClick={() => navigate('/register', { state: { from: '/beautician' } })}
              className="w-full py-3 bg-pink-100 text-pink-600 font-semibold rounded-xl hover:bg-pink-200 transition-all"
            >
              Create New Account
            </button>
            <button
              onClick={() => setShowLoginModal(false)}
              className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  };

  // =================== BOOKING MODAL ===================
  const BookingModal = () => {
    if (!showBookingModal || !selectedBeautician) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-2xl w-full p-8 relative animate-fadeIn">
          <button
            onClick={() => setShowBookingModal(false)}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="text-center mb-8">
            <img
              src={getProfileImage(selectedBeautician)}
              alt={selectedBeautician.fullName}
              className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-pink-100 object-cover"
            />
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Book with {selectedBeautician.fullName}</h2>
            <p className="text-gray-600">Choose your preferred booking type</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* At Salon Booking */}
            <button
              onClick={() => handleBookingTypeSelection('salon')}
              className="group p-8 border-2 border-pink-200 rounded-2xl hover:border-pink-500 hover:bg-pink-50 transition-all text-left"
            >
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-pink-200 transition-colors">
                <Building2 className="w-8 h-8 text-pink-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">At Salon</h3>
              <p className="text-gray-600 mb-4">Visit the salon for your appointment</p>
              <div className="flex items-center text-pink-600 font-semibold">
                Book Now
                <span className="ml-2 group-hover:ml-4 transition-all">→</span>
              </div>
            </button>

            {/* At Home Booking */}
            <button
              onClick={() => handleBookingTypeSelection('home')}
              className="group p-8 border-2 border-purple-200 rounded-2xl hover:border-purple-500 hover:bg-purple-50 transition-all text-left"
            >
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-purple-200 transition-colors">
                <Home className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">At Home</h3>
              <p className="text-gray-600 mb-4">Beautician comes to your location</p>
              <div className="flex items-center text-purple-600 font-semibold">
                Book Now
                <span className="ml-2 group-hover:ml-4 transition-all">→</span>
              </div>
            </button>
          </div>

          <p className="text-center text-sm text-gray-500 mt-6">
            You can select date, time, and services on the next page
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-pink-50">
      <BHeader />
      
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-10 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
      </div>

      <div className="relative z-10">
        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-pink-500 mb-4"></div>
              <p className="text-xl font-semibold text-gray-700">Loading beauticians...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="flex items-center justify-center min-h-screen">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 max-w-md text-center">
              <div className="text-6xl mb-4">❌</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Oops! Something went wrong</h2>
              <p className="text-gray-600 mb-6">{error}</p>
              <button
                onClick={fetchBeauticians}
                className="px-6 py-3 bg-pink-500 text-white font-semibold rounded-lg hover:bg-pink-600 transition-colors flex items-center gap-2 mx-auto"
              >
                <RefreshCw className="w-5 h-5" />
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        {!loading && !error && (
          <div className="container mx-auto px-4 py-8">
            {/* Hero Section */}
            <div className="text-center mb-12 animate-fade-in">
              <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-4">
                Find Your Perfect Beautician
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Discover talented beauty professionals ready to make you look and feel amazing
              </p>
            </div>

            {/* Search and Filters */}
            <div className="max-w-7xl mx-auto mb-8">
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Sidebar Filters */}
                <div className="lg:w-80 flex-shrink-0">
                  <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 sticky top-4">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                      <Filter className="w-6 h-6 text-pink-500" />
                      Filters
                    </h2>

                    {/* Search Bar */}
                    <div className="mb-6">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Search
                      </label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="text"
                          placeholder="Search by name..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    {/* Service Filter */}
                    <div className="mb-6">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Services
                      </label>
                      <div className="space-y-2">
                        {services.map(service => (
                          <button
                            key={service.id}
                            onClick={() => setSelectedService(service.id)}
                            className={`w-full px-4 py-3 rounded-xl font-semibold transition-all text-left flex items-center gap-3 ${
                              selectedService === service.id
                                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                            }`}
                          >
                            <span className="text-xl">{service.icon}</span>
                            <span>{service.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Location Filter */}
                    <div className="mb-6">
                      <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-pink-500" />
                        Location
                      </label>
                      <select
                        value={selectedLocation}
                        onChange={(e) => setSelectedLocation(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none transition-colors font-semibold text-gray-700 bg-white"
                      >
                        {locations.map(location => (
                          <option key={location} value={location}>{location}</option>
                        ))}
                      </select>
                    </div>

                    {/* Results Count */}
                    <div className="pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-600">
                        Found <span className="font-bold text-pink-600 text-lg">{filteredBeauticians.length}</span> beautician{filteredBeauticians.length !== 1 ? 's' : ''}
                      </p>
                    </div>

                    {/* Clear Filters Button */}
                    {(selectedService !== 'all' || selectedLocation !== 'All Locations' || searchQuery !== '') && (
                      <button
                        onClick={() => {
                          setSelectedService('all');
                          setSelectedLocation('all');
                          setSearchQuery('');
                        }}
                        className="w-full mt-4 px-4 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Clear Filters
                      </button>
                    )}
                  </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 min-w-0">
                  <main>
                    {/* Beauticians List */}
                    <div className="space-y-4 mb-8">
                  {filteredBeauticians.map((beautician, index) => (
                    <div
                      key={beautician._id || index}
                      className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden animate-fade-in"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <div className="flex flex-col md:flex-row">
                        {/* Profile Image Section */}
                        <div className="relative w-full md:w-64 h-64 md:h-auto flex-shrink-0">
                          <img
                            src={getProfileImage(beautician)}
                            alt={beautician.fullName}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(beautician.fullName)}&size=400&background=ec4899&color=fff`;
                            }}
                          />
                          <div className="absolute top-4 right-4">
                            <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-pink-100 transition-colors">
                              <Heart className="w-5 h-5 text-pink-500" />
                            </button>
                          </div>
                          <div className="absolute bottom-4 left-4">
                            <div className="flex items-center gap-1 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="font-bold text-gray-800">{beautician.rating || 4.5}</span>
                              <span className="text-sm text-gray-600">({beautician.reviewCount || 0})</span>
                            </div>
                          </div>
                        </div>

                        {/* Content Section */}
                        <div className="flex-1 p-6">
                          <div className="flex flex-col h-full">
                            {/* Header */}
                            <div className="mb-4">
                              <h3 className="text-2xl font-bold text-gray-800 mb-2">{beautician.fullName}</h3>
                              
                              <div className="flex flex-wrap items-center gap-4 mb-3">
                                <div className="flex items-center gap-2 text-pink-600">
                                  <Award className="w-5 h-5" />
                                  <span className="font-semibold">{beautician.specialty || 'Beauty Specialist'}</span>
                                </div>

                                <div className="flex items-center gap-2 text-gray-600">
                                  <MapPin className="w-4 h-4" />
                                  <span>{beautician.location}</span>
                                </div>
                              </div>

                              {beautician.bio && (
                                <p className="text-gray-600 text-sm line-clamp-2">{beautician.bio}</p>
                              )}
                            </div>

                            {/* Services */}
                            {beautician.services && beautician.services.length > 0 && (
                              <div className="mb-4">
                                <div className="flex flex-wrap gap-2">
                                  {beautician.services.slice(0, 4).map((service, idx) => (
                                    <span
                                      key={idx}
                                      className="px-3 py-1 bg-pink-100 text-pink-600 text-xs font-semibold rounded-full"
                                    >
                                      {service}
                                    </span>
                                  ))}
                                  {beautician.services.length > 4 && (
                                    <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full">
                                      +{beautician.services.length - 4} more
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Bottom Info Row */}
                            <div className="flex flex-wrap items-center gap-4 mb-4 text-sm">
                              {beautician.pricing && (
                                <div className="flex items-center gap-2 text-gray-700">
                                  <DollarSign className="w-5 h-5 text-green-600" />
                                  <span className="font-bold">₹{beautician.pricing.min} - ₹{beautician.pricing.max}</span>
                                </div>
                              )}

                              {beautician.availability && beautician.availability.length > 0 && (
                                <div className="flex items-center gap-2 text-gray-600">
                                  <Clock className="w-4 h-4" />
                                  <span>Available: <span className="font-semibold text-gray-800">{beautician.availability.slice(0, 2).join(', ')}</span></span>
                                </div>
                              )}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 mt-auto">
                              <button 
                                onClick={() => handleViewProfile(beautician)}
                                className="flex-1 md:flex-none px-6 py-3 border-2 border-pink-500 text-pink-500 font-semibold rounded-lg hover:bg-pink-50 transition-colors"
                              >
                                View Profile
                              </button>
                              <button 
                                onClick={() => handleBookingClick(beautician)}
                                className={`flex-1 py-3 px-6 font-semibold rounded-lg transition-all flex items-center justify-center gap-2 ${
                                  isLoggedIn
                                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:shadow-lg hover:scale-105'
                                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                }`}
                              >
                                {isLoggedIn ? (
                                  <>
                                    <Calendar className="w-5 h-5" />
                                    Book Appointment
                                  </>
                                ) : (
                                  <>
                                    <Lock className="w-5 h-5" />
                                    Login to Book
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* No Results */}
                {filteredBeauticians.length === 0 && !loading && !error && beauticians.length > 0 && (
                  <div className="text-center py-16 bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">No beauticians found</h3>
                    <p className="text-gray-600 mb-6">Try adjusting your filters or search terms</p>
                    <button
                      onClick={() => {
                        setSelectedService('all');
                        setSelectedLocation('all');
                        setSearchQuery('');
                      }}
                      className="px-6 py-3 bg-pink-500 text-white font-semibold rounded-lg hover:bg-pink-600 transition-colors"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}

                {/* Empty State - No Beauticians at All */}
                {beauticians.length === 0 && !loading && !error && (
                  <div className="text-center py-16 bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg">
                    <div className="text-6xl mb-4">💼</div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">No approved beauticians yet</h3>
                    <p className="text-gray-600 mb-6">Check back later for available beauticians</p>
                    <button
                      onClick={fetchBeauticians}
                      className="px-6 py-3 bg-pink-500 text-white font-semibold rounded-lg hover:bg-pink-600 transition-colors flex items-center gap-2 mx-auto"
                    >
                      <RefreshCw className="w-5 h-5" />
                      Refresh
                    </button>
                  </div>
                )}
                  </main>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <BookingModal />
      <LoginModal />
      <ProfileModal />

      <style jsx>{`
        @keyframes gradient-x {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          25% {
            transform: translate(20px, -50px) scale(1.1);
          }
          50% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          75% {
            transform: translate(50px, 50px) scale(1.05);
          }
        }

        @keyframes twinkle {
          0%, 100% {
            opacity: 0;
            transform: scale(0);
          }
          50% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(180deg);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 15s ease infinite;
        }

        .animate-blob {
          animation: blob 20s infinite;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }

        .animation-delay-6000 {
          animation-delay: 6s;
        }

        .animate-twinkle {
          animation: twinkle 3s ease-in-out infinite;
        }

        .animation-delay-1000 {
          animation-delay: 1s;
        }

        .animation-delay-3000 {
          animation-delay: 3s;
        }

        .animation-delay-5000 {
          animation-delay: 5s;
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }

        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-gradient-x,
          .animate-blob,
          .animate-twinkle,
          .animate-float,
          .animate-bounce-slow {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}

export default Beautician;
