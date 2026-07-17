import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Briefcase, Award, Image, DollarSign, Clock, FileText, Check, Upload, Calendar, Lock, ImagePlus, X } from 'lucide-react';
import { registerBeauticiansAPI } from '../services/allAPI';
import { useNavigate } from "react-router-dom";



function Registerations() {
  const navigate = useNavigate();

 

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    specialty: '',
    experience: '',
    bio: '',
    services: [],
    priceRange: '',
    availability: [],
    certifications: [],
    portfolio: [],
    profilepic: null,
    role: 'beautician'
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [previewImage, setPreviewImage] = useState(null);
  const [certificationPreviews, setCertificationPreviews] = useState([]);
  const [portfolioPreviews, setPortfolioPreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleServiceToggle = (serviceId) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.includes(serviceId)
        ? prev.services.filter(s => s !== serviceId)
        : [...prev.services, serviceId]
    }));
  };

  const handleAvailabilityToggle = (day) => {
    setFormData(prev => ({
      ...prev,
      availability: prev.availability.includes(day)
        ? prev.availability.filter(d => d !== day)
        : [...prev.availability, day]
    }));
  };

  const handleImageUpload = (e) => {
    if (e.target.files[0]) {
      setFormData(prev => ({ ...prev, profilepic: e.target.files[0] }));
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result);
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleCertificationUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setFormData(prev => ({ 
        ...prev, 
        certifications: [...prev.certifications, ...files] 
      }));
      
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setCertificationPreviews(prev => [...prev, {
            name: file.name,
            preview: reader.result,
            type: file.type
          }]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeCertification = (index) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter((_, i) => i !== index)
    }));
    setCertificationPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handlePortfolioUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      // Limit to 20 images total
      const currentCount = formData.portfolio.length;
      const remainingSlots = 20 - currentCount;
      
      if (remainingSlots <= 0) {
        alert('Portfolio limit reached! You can upload a maximum of 20 images.');
        return;
      }
      
      const filesToAdd = files.slice(0, remainingSlots);
      
      if (files.length > remainingSlots) {
        alert(`Only ${remainingSlots} more image(s) can be added. Portfolio limit is 20 images.`);
      }
      
      setFormData(prev => ({ 
        ...prev, 
        portfolio: [...prev.portfolio, ...filesToAdd] 
      }));
      
      filesToAdd.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPortfolioPreviews(prev => [...prev, {
            name: file.name,
            preview: reader.result
          }]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePortfolioImage = (index) => {
    setFormData(prev => ({
      ...prev,
      portfolio: prev.portfolio.filter((_, i) => i !== index)
    }));
    setPortfolioPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Replace the handleSubmit function in your Registerations.jsx with this fixed version:

const handleSubmit = async () => {
  setIsSubmitting(true);
  
  try {
    // Create FormData object for file upload
    const submitData = new FormData();
    
    // Create a data object without files
    const dataToSend = {
      fullName: formData.fullName,
      email: formData.email.toLowerCase().trim(), // ✅ Clean email before sending
      password: formData.password,
      phone: formData.phone,
      location: formData.location,
      specialty: formData.specialty,
      experience: formData.experience,
      bio: formData.bio,
      services: formData.services,
      priceRange: formData.priceRange,
      availability: formData.availability,
      role: formData.role
    };
    
    // Append the JSON data as a string
    submitData.append('data', JSON.stringify(dataToSend));
    
    // Append profile picture if exists
    if (formData.profilepic) {
      submitData.append('profilepic', formData.profilepic);
    }
    
    // Append certifications if exist
    if (formData.certifications.length > 0) {
      formData.certifications.forEach(cert => {
        submitData.append('certifications', cert);
      });
    }

    // Append portfolio images if exist
    if (formData.portfolio.length > 0) {
      formData.portfolio.forEach(image => {
        submitData.append('portfolio', image);
      });
    }

    // Use registerBeauticiansAPI from allAPI.js
    const response = await registerBeauticiansAPI(submitData);
    
    // ✅ FIXED: Parse response properly
    let result;
    try {
      result = await response.json();
    } catch (jsonError) {
      console.error('JSON parse error:', jsonError);
      throw new Error('Invalid response from server');
    }

    console.log('Response status:', response.status);
    console.log('Response data:', result);

    // ✅ FIXED: Check response status properly
    if (response.ok && result.success) {
      navigate("/");


      alert('✅ Registration submitted successfully! We will review your application within 2-3 business days and notify you via email.');
      
      // Reset form
      setFormData({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        location: '',
        specialty: '',
        experience: '',
        bio: '',
        services: [],
        priceRange: '',
        availability: [],
        certifications: [],
        portfolio: [],
        profilepic: null,
        role: 'beautician'
      });
      setCurrentStep(1);
      setPreviewImage(null);
      setCertificationPreviews([]);
      setPortfolioPreviews([]);
    } else {
      // ✅ FIXED: Better error message handling
      const errorMessage = result.message || 'Failed to submit registration. Please try again.';
      
      // ✅ Check if it's a duplicate email error
      if (errorMessage.includes('already registered') || errorMessage.includes('already exists')) {
        alert(`❌ ${errorMessage}\n\nPlease try:\n• Using a different email address\n• Logging in if you already have an account`);
      } else {
        alert(`❌ ${errorMessage}`);
      }
      
      console.error('Registration failed:', result);
    }
  } catch (error) {
    console.error('Submission error:', error);
    
    // ✅ FIXED: Better network error handling
    if (error.message === 'Failed to fetch' || error.message.includes('Network')) {
      alert('❌ Network error. Please check your internet connection and try again.');
    } else {
      alert('❌ ' + (error.message || 'An unexpected error occurred. Please try again.'));
    }
  } finally {
    setIsSubmitting(false);
  }
};

  const specialtyOptions = [
    { value: 'makeup', label: 'Makeup Artist' },
    { value: 'hair', label: 'Hair Stylist' },
    { value: 'skincare', label: 'Skincare Specialist' },
    { value: 'nail', label: 'Nail Artist' },
    { value: 'spa', label: 'Spa Therapist' },
    { value: 'bridal', label: 'Bridal Specialist' },
    { value: 'all', label: 'All-round Beautician' }
  ];

  const experienceOptions = [
    { value: '1-2', label: '1-2 years' },
    { value: '3-5', label: '3-5 years' },
    { value: '6-10', label: '6-10 years' },
    { value: '10+', label: '10+ years' }
  ];

  const servicesList = [
    'Facial', 'Hair Cut & Style', 'Makeup', 'Manicure & Pedicure', 
    'Spa Treatments', 'Hair Coloring', 'Waxing', 'Threading'
  ];

  const priceRanges = [
    { value: '$20-50', label: '$20 - $50' },
    { value: '$50-100', label: '$50 - $100' },
    { value: '$100-200', label: '$100 - $200' },
    { value: '$200+', label: '$200+' }
  ];

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full mb-4">
            <Award className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Become a Beautician Partner</h1>
          <p className="text-gray-600 text-lg">Join our platform and grow your beauty business</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {[1, 2, 3].map((step) => (
              <React.Fragment key={step}>
                <div className="flex flex-col items-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all ${
                    currentStep >= step
                      ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white scale-110'
                      : 'bg-gray-200 text-gray-500'
                  }`}>
                    {currentStep > step ? <Check className="w-6 h-6" /> : step}
                  </div>
                  <span className={`mt-2 text-sm font-medium ${
                    currentStep >= step ? 'text-pink-600' : 'text-gray-500'
                  }`}>
                    {step === 1 ? 'Personal Info' : step === 2 ? 'Professional' : 'Additional'}
                  </span>
                </div>
                {step < 3 && (
                  <div className={`flex-1 h-1 mx-4 rounded transition-all ${
                    currentStep > step ? 'bg-gradient-to-r from-purple-500 to-pink-600' : 'bg-gray-200'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Step 1: Personal Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Personal Information</h2>
              
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <User className="w-4 h-4" />
                  Full Name *
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  required
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <Mail className="w-4 h-4" />
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="your.email@example.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  required
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <Lock className="w-4 h-4" />
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Create a strong password"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <Phone className="w-4 h-4" />
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  required
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <MapPin className="w-4 h-4" />
                  Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="City, State"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  required
                />
              </div>
            </div>
          )}

          {/* Step 2: Professional Information */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Professional Details</h2>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <Briefcase className="w-4 h-4" />
                  Specialty *
                </label>
                <select
                  name="specialty"
                  value={formData.specialty}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  required
                >
                  <option value="">Select your specialty</option>
                  {specialtyOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <Clock className="w-4 h-4" />
                  Years of Experience *
                </label>
                <select
                  name="experience"
                  value={formData.experience}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  required
                >
                  <option value="">Select experience</option>
                  {experienceOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <Award className="w-4 h-4" />
                  Services Offered * (Select all that apply)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {servicesList.map((service, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleServiceToggle(service)}
                      className={`p-3 rounded-lg border-2 transition-all text-center ${
                        formData.services.includes(service)
                          ? 'border-pink-500 bg-pink-50 text-pink-600 scale-105'
                          : 'border-gray-200 hover:border-pink-300'
                      }`}
                    >
                      <div className="text-xs font-medium">{service}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <DollarSign className="w-4 h-4" />
                  Price Range
                </label>
                <select
                  name="priceRange"
                  value={formData.priceRange}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                >
                  <option value="">Select price range</option>
                  {priceRanges.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Step 3: Additional Information */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Additional Information</h2>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <FileText className="w-4 h-4" />
                  Professional Bio
                </label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  placeholder="Tell us about yourself, your expertise, and what makes you unique..."
                  rows="4"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <Calendar className="w-4 h-4" />
                  Available Days (Select all that apply)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {daysOfWeek.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleAvailabilityToggle(day)}
                      className={`p-3 rounded-lg border-2 transition-all font-medium ${
                        formData.availability.includes(day)
                          ? 'border-pink-500 bg-pink-50 text-pink-600'
                          : 'border-gray-200 hover:border-pink-300'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <Award className="w-4 h-4" />
                  Certifications & Qualifications
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-pink-500 transition-colors">
                  <label className="cursor-pointer block text-center">
                    <Upload className="w-10 h-10 mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-600 mb-1">Click to upload certification files</p>
                    <p className="text-sm text-gray-400">PDF, JPG, PNG up to 10MB (Multiple files allowed)</p>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      multiple
                      onChange={handleCertificationUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                
                {certificationPreviews.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-sm font-medium text-gray-700">Uploaded Files:</p>
                    {certificationPreviews.map((cert, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3">
                          {cert.type.startsWith('image/') ? (
                            <img src={cert.preview} alt={cert.name} className="w-12 h-12 object-cover rounded" />
                          ) : (
                            <div className="w-12 h-12 bg-red-100 rounded flex items-center justify-center">
                              <FileText className="w-6 h-6 text-red-600" />
                            </div>
                          )}
                          <span className="text-sm text-gray-700 font-medium">{cert.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCertification(index)}
                          className="text-red-500 hover:text-red-700 text-sm font-medium"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <ImagePlus className="w-4 h-4" />
                  Portfolio - Showcase Your Work 
                  <span className="text-xs font-normal text-green-600 bg-green-50 px-2 py-1 rounded">
                    Optional
                  </span>
                  <span className="text-xs font-normal text-gray-500">
                    ({formData.portfolio.length}/20 images)
                  </span>
                </label>
                <p className="text-xs text-gray-500 mb-3">
                  💡 Upload photos of your previous work to attract more clients. You can also add these later from your profile.
                </p>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-pink-500 transition-colors">
                  <label className="cursor-pointer block text-center">
                    <ImagePlus className="w-10 h-10 mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-600 mb-1">Click to upload portfolio images</p>
                    <p className="text-sm text-gray-400">
                      Upload examples of your best work (JPG, PNG up to 5MB each)
                    </p>
                    <p className="text-xs text-pink-600 font-medium mt-1">
                      Maximum 20 images • This is optional
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePortfolioUpload}
                      className="hidden"
                      disabled={formData.portfolio.length >= 20}
                    />
                  </label>
                </div>
                
                {portfolioPreviews.length === 0 && (
                  <div className="mt-3 text-center">
                    <p className="text-xs text-gray-500">
                      ✨ No portfolio images yet. Don't worry, you can skip this step and add them later!
                    </p>
                  </div>
                )}
                
                {portfolioPreviews.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 mb-3">
                      Portfolio Images ({portfolioPreviews.length}/20)
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {portfolioPreviews.map((image, index) => (
                        <div key={index} className="relative group">
                          <img 
                            src={image.preview} 
                            alt={`Portfolio ${index + 1}`} 
                            className="w-full h-32 object-cover rounded-lg border-2 border-gray-200 hover:border-pink-400 transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => removePortfolioImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                            title="Remove image"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity truncate px-2">
                            {image.name}
                          </div>
                        </div>
                      ))}
                    </div>
                    {formData.portfolio.length < 20 && (
                      <p className="text-xs text-gray-500 mt-2">
                        💡 You can add {20 - formData.portfolio.length} more image(s)
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <Image className="w-4 h-4" />
                  Profile Picture
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-pink-500 transition-colors">
                  {previewImage ? (
                    <div className="space-y-4">
                      <img src={previewImage} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewImage(null);
                          setFormData(prev => ({ ...prev, profilepic: null }));
                        }}
                        className="text-sm text-pink-600 hover:text-pink-700 font-medium"
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer">
                      <Upload className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                      <p className="text-gray-600 mb-1">Click to upload your profile picture</p>
                      <p className="text-sm text-gray-400">PNG, JPG up to 5MB</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="bg-pink-50 border border-pink-200 rounded-lg p-4">
                <h4 className="font-semibold text-pink-800 mb-2">📋 Before You Submit</h4>
                <ul className="text-sm text-pink-700 space-y-1">
                  <li>• Ensure all required information is accurate</li>
                  <li>• Portfolio images are optional - you can add them now or later</li>
                  <li>• We'll review your application within 2-3 business days</li>
                  <li>• You'll receive an email notification about your status</li>
                </ul>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4 mt-8 pt-6 border-t">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={() => setCurrentStep(currentStep - 1)}
                disabled={isSubmitting}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
            )}
            
            {currentStep < 3 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(currentStep + 1)}
                disabled={
                  (currentStep === 1 && (!formData.fullName || !formData.email || !formData.password || !formData.phone || !formData.location)) ||
                  (currentStep === 2 && (!formData.specialty || !formData.experience || formData.services.length === 0))
                }
                className={`flex-1 px-6 py-3 font-semibold rounded-lg transition-colors ${
                  ((currentStep === 1 && (!formData.fullName || !formData.email || !formData.password || !formData.phone || !formData.location)) ||
                  (currentStep === 2 && (!formData.specialty || !formData.experience || formData.services.length === 0)))
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-500 to-pink-600 text-white hover:from-purple-600 hover:to-pink-700'
                }`}
              >
                Next Step
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-pink-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Submit Registration</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mt-8 grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 text-center">
            <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Award className="w-6 h-6 text-pink-600" />
            </div>
            <h3 className="font-bold text-gray-800 mb-2">Verified Profile</h3>
            <p className="text-sm text-gray-600">Get a verified badge to build trust with clients</p>
          </div>
          
          <div className="bg-white rounded-xl p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-bold text-gray-800 mb-2">Easy Booking</h3>
            <p className="text-sm text-gray-600">Manage appointments effortlessly through our platform</p>
          </div>
          
          <div className="bg-white rounded-xl p-6 text-center">
            <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <DollarSign className="w-6 h-6 text-pink-600" />
            </div>
            <h3 className="font-bold text-gray-800 mb-2">Grow Your Business</h3>
            <p className="text-sm text-gray-600">Reach more clients and increase your earnings</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Registerations;