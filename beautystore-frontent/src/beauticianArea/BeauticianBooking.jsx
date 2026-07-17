





import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Star, MapPin, Award, CheckCircle, ArrowLeft, Home, Building2, LogIn } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import serverURL from '../services/serverURL';

function BeauticianBooking() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Check if user is logged in
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  useEffect(() => {
    // Check if user token exists in sessionStorage or localStorage
    const token = sessionStorage.getItem('token') || localStorage.getItem('token');
    const userLoggedIn = !!token;
    
    setIsLoggedIn(userLoggedIn);
    
    // If not logged in, show login prompt
    if (!userLoggedIn) {
      setShowLoginPrompt(true);
    }
  }, []);
  
  // Get beautician and booking type from navigation state
  const { beautician, bookingType } = location.state || {};

  // Default beautician data if none provided
  const defaultBeautician = {
    id: 1,
    fullName: "Sarah Johnson",
    specialty: "Hair & Makeup Specialist",
    rating: 4.9,
    reviews: 234,
    experience: "8 years",
    profilepic: null,
    priceRange: "$80",
    location: "Downtown Studio",
    bio: "Passionate about bringing out your natural beauty with over 8 years of experience in hair styling and makeup artistry.",
    services: ["Haircut & Styling", "Hair Coloring", "Makeup Application", "Bridal Package"]
  };

  const selectedBeautician = beautician || defaultBeautician;
  
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedService, setSelectedService] = useState(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  // Generate service list with pricing
  const serviceList = selectedBeautician.services?.map(service => ({
    name: service,
    duration: "60 min",
    price: selectedBeautician.priceRange || "$80"
  })) || [
    { name: "Haircut & Styling", duration: "60 min", price: "$80" },
    { name: "Hair Coloring", duration: "120 min", price: "$150" },
    { name: "Makeup Application", duration: "45 min", price: "$75" },
    { name: "Bridal Package", duration: "180 min", price: "$300" }
  ];

  const timeSlots = [
    "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
    "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"
  ];

  const getProfileImage = (beautician) => {
    if (beautician.profilepic) {
      return `${serverURL}/uploads/${beautician.profilepic}`;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(beautician.fullName)}&size=800&background=ec4899&color=fff`;
  };

  const handleBooking = () => {
    if (!isLoggedIn) {
      setShowLoginPrompt(true);
      return;
    }

    if (selectedDate && selectedTime && selectedService) {
      setBookingConfirmed(true);
    } else {
      alert('Please complete all fields to book your appointment.');
    }
  };

  const resetBooking = () => {
    setSelectedDate('');
    setSelectedTime('');
    setSelectedService(null);
    setBookingConfirmed(false);
  };

  const handleLoginRedirect = () => {
    // Save current location to redirect back after login
    navigate('/login', { 
      state: { 
        from: location.pathname,
        beautician: selectedBeautician,
        bookingType: bookingType 
      } 
    });
  };

  // Login Prompt Modal
  const LoginPrompt = () => {
    if (!showLoginPrompt) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center animate-fadeIn">
          <div className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-10 h-10 text-pink-600" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Login Required</h2>
          <p className="text-gray-600 mb-6">
            Please login to book an appointment with our beauticians
          </p>

          <div className="space-y-3">
            <button
              onClick={handleLoginRedirect}
              className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all"
            >
              Login to Continue
            </button>
            <button
              onClick={() => navigate('/beautician')}
              className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all"
            >
              Back to Beauticians
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (bookingConfirmed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 max-w-lg w-full text-center animate-fadeIn">
          <div className="mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Booking Confirmed!</h2>
            <p className="text-gray-600">Your appointment has been successfully scheduled</p>
          </div>

          <div className="bg-purple-50 rounded-2xl p-6 mb-6 text-left">
            <div className="flex items-center gap-4 mb-4 pb-4 border-b border-purple-200">
              <img
                src={getProfileImage(selectedBeautician)}
                alt={selectedBeautician.fullName}
                className="w-16 h-16 rounded-full object-cover"
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedBeautician.fullName)}&size=400&background=ec4899&color=fff`;
                }}
              />
              <div>
                <h3 className="font-bold text-gray-800">{selectedBeautician.fullName}</h3>
                <p className="text-sm text-gray-600">{selectedBeautician.specialty}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Booking Type:</span>
                <span className="font-semibold text-gray-800 flex items-center gap-1">
                  {bookingType === 'home' ? <Home className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                  {bookingType === 'home' ? 'Home Service' : 'Parlor Visit'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Service:</span>
                <span className="font-semibold text-gray-800">{selectedService.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span className="font-semibold text-gray-800">{selectedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Time:</span>
                <span className="font-semibold text-gray-800">{selectedTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-semibold text-gray-800">{selectedService.duration}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-purple-200">
                <span className="text-gray-600">Total:</span>
                <span className="font-bold text-lg text-purple-600">{selectedService.price}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/beautician')}
              className="flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition-all"
            >
              Back to List
            </button>
            <button
              onClick={resetBooking}
              className="flex-1 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 text-white font-bold py-3 rounded-xl hover:shadow-lg transition-all"
            >
              Book Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button 
          onClick={() => navigate('/beauticians')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Beauticians</span>
        </button>

        {/* Login Required Warning Banner (if not logged in) */}
        {!isLoggedIn && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-lg">
            <div className="flex items-center">
              <LogIn className="w-5 h-5 text-yellow-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-yellow-800">
                  You need to login to book an appointment
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Booking Type Badge */}
        {bookingType && (
          <div className="mb-4">
            <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold ${
              bookingType === 'home' 
                ? 'bg-pink-100 text-pink-700' 
                : 'bg-purple-100 text-purple-700'
            }`}>
              {bookingType === 'home' ? <Home className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
              {bookingType === 'home' ? 'Home Service Booking' : 'Parlor Visit Booking'}
            </span>
          </div>
        )}

        {/* Beautician Profile Header */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8">
          <div className="grid md:grid-cols-2 gap-0">
            <div className="relative h-80 md:h-auto">
              <img
                src={getProfileImage(selectedBeautician)}
                alt={selectedBeautician.fullName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedBeautician.fullName)}&size=800&background=ec4899&color=fff`;
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            </div>
            
            <div className="p-8 flex flex-col justify-center">
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                {selectedBeautician.fullName}
              </h1>
              <p className="text-xl text-purple-600 mb-4">{selectedBeautician.specialty || 'Beauty Professional'}</p>
              
              <p className="text-gray-600 mb-6">{selectedBeautician.bio}</p>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <div>
                    <div className="font-semibold text-gray-800">5.0</div>
                    <div className="text-xs text-gray-500">New Professional</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-500" />
                  <div>
                    <div className="font-semibold text-gray-800">{selectedBeautician.experience}</div>
                    <div className="text-xs text-gray-500">Experience</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-5 h-5 text-purple-500" />
                <span>{selectedBeautician.location}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Section */}
        <div className="grid md:grid-cols-3 gap-8">
          {/* Services */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Select a Service</h2>
            {serviceList.map((service, index) => (
              <div
                key={index}
                onClick={() => isLoggedIn && setSelectedService(service)}
                className={`bg-white rounded-2xl p-6 transition-all duration-300 ${
                  isLoggedIn ? 'cursor-pointer hover:shadow-lg' : 'opacity-60 cursor-not-allowed'
                } ${
                  selectedService?.name === service.name
                    ? 'ring-4 ring-purple-500 shadow-xl'
                    : 'shadow-md'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">{service.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">
                      <Clock className="inline w-4 h-4 mr-1" />
                      {service.duration}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-purple-600">{service.price}</div>
                    {selectedService?.name === service.name && (
                      <span className="text-xs font-semibold text-purple-600">✓ Selected</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Date & Time Selection */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                <Calendar className="inline w-5 h-5 mr-2 text-purple-500" />
                Select Date
              </h3>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                disabled={!isLoggedIn}
                className={`w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none transition-colors ${
                  !isLoggedIn ? 'bg-gray-100 cursor-not-allowed' : ''
                }`}
              />
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                <Clock className="inline w-5 h-5 mr-2 text-purple-500" />
                Select Time
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => isLoggedIn && setSelectedTime(time)}
                    disabled={!isLoggedIn}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                      !isLoggedIn 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : selectedTime === time
                        ? 'bg-purple-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleBooking}
              disabled={!isLoggedIn || !selectedService || !selectedDate || !selectedTime}
              className={`w-full font-bold py-4 rounded-xl transition-all duration-300 ${
                isLoggedIn && selectedService && selectedDate && selectedTime
                  ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 text-white hover:shadow-2xl hover:scale-105'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {!isLoggedIn ? 'Login to Book' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      </div>

      {/* Login Prompt Modal */}
      <LoginPrompt />

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}

export default BeauticianBooking;