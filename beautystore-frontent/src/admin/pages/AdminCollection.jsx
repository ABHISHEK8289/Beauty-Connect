import React, { useState, useEffect } from 'react';
import { Users, Sparkles, TrendingUp, CheckCircle, XCircle, Clock, Search, RefreshCw, AlertCircle, Eye, Award, Phone, Mail, MapPin, Briefcase, Trash2, Plus, Download, Filter, BarChart3, Calendar, Activity, User, FileText, Image as ImageIcon, Shield, Star, DollarSign } from 'lucide-react';
import { getAllBeauticiansAPI, updateBeauticianStatusAPI, deleteBeauticianAPI, getAllProductsAPI, deleteProductAPI } from '../../services/allAPI';
import { useNavigate } from 'react-router-dom';
import serverURL from '../../services/serverURL';

export default function AdminCollection() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedBeautician, setSelectedBeautician] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  
  const [allBeauticians, setAllBeauticians] = useState([]);
  const [pendingBeauticians, setPendingBeauticians] = useState([]);
  const [approvedBeauticians, setApprovedBeauticians] = useState([]);
  const [rejectedBeauticians, setRejectedBeauticians] = useState([]);
  const [allProducts, setAllProducts] = useState([]);

  const getAuthHeaders = () => {
    const token = sessionStorage.getItem('token');
    return { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
  };

  const fetchAllBeauticians = async () => {
    try {
      setLoading(true);
      setError(null);
      const reqHeader = getAuthHeaders();
      
      const result = await getAllBeauticiansAPI(reqHeader);
      
      if (result && result.status === 200) {
        const responseData = result.data;
        
        if (responseData.success && responseData.data) {
          const beauticiansData = responseData.data;
          setAllBeauticians(beauticiansData);
          setPendingBeauticians(beauticiansData.filter(b => b.status === 'pending'));
          setApprovedBeauticians(beauticiansData.filter(b => b.status === 'approved'));
          setRejectedBeauticians(beauticiansData.filter(b => b.status === 'rejected'));
        } else if (Array.isArray(responseData)) {
          setAllBeauticians(responseData);
          setPendingBeauticians(responseData.filter(b => b.status === 'pending'));
          setApprovedBeauticians(responseData.filter(b => b.status === 'approved'));
          setRejectedBeauticians(responseData.filter(b => b.status === 'rejected'));
        }
      } else if (result && result.status === 401) {
        setError('Authentication failed. Please login again.');
      } else {
        setError('Failed to load data. Please check your backend connection.');
      }
    } catch (err) {
      console.error('Network error:', err);
      setError(`Network error: ${err.message}. Please check your connection and backend server.`);
    } finally {
      setLoading(false);
    }
  };

  const handleBeauticianStatus = async (id, status) => {
    if (!window.confirm(`Are you sure you want to ${status} this beautician?`)) return;

    try {
      setLoading(true);
      const reqHeader = getAuthHeaders();
      const result = await updateBeauticianStatusAPI(id, status, reqHeader);
      
      if (result && result.status === 200) {
        alert(`✓ Beautician ${status} successfully!`);
        await fetchAllBeauticians();
        setSelectedBeautician(null);
      } else {
        alert(`✗ Failed to ${status} beautician`);
      }
    } catch (err) {
      console.error('Status update error:', err);
      alert(`✗ Error: Could not ${status} beautician`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBeautician = async (id, name) => {
    if (!window.confirm(`⚠️ Are you sure you want to permanently delete ${name}?\n\nThis action cannot be undone and will delete all associated files.`)) return;

    try {
      setLoading(true);
      const reqHeader = getAuthHeaders();
      const result = await deleteBeauticianAPI(id, reqHeader);
      
      if (result && result.status === 200) {
        alert('✓ Beautician deleted successfully!');
        await fetchAllBeauticians();
        setSelectedBeautician(null);
      } else {
        alert('✗ Failed to delete beautician');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('✗ Error: Could not delete beautician');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = () => {
    navigate('/proreg');
  };

  const handleRemoveProduct = async (id, name) => {
    if (!window.confirm(`⚠️ Are you sure you want to remove "${name}"?\n\nThis action cannot be undone.`)) return;
    try {
      setLoading(true);
      const reqHeader = getAuthHeaders();
      const result = await deleteProductAPI(id, reqHeader);
      if (result && result.status === 200) {
        alert('✓ Product removed successfully!');
        await fetchAllProducts();
      } else {
        alert('✗ Failed to remove product');
      }
    } catch (err) {
      console.error('Remove product error:', err);
      alert('✗ Error: Could not remove product');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllProducts = async () => {
    try {
      setLoading(true);
      const result = await getAllProductsAPI();
      if (result && result.data && result.data.success) {
        setAllProducts(result.data.products);
      } else if (result && Array.isArray(result.data)) {
        setAllProducts(result.data);
      }
    } catch (err) {
      console.error('Fetch products error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'beauticians' || activeTab === 'overview') {
      fetchAllBeauticians();
    }
    if (activeTab === 'removeProduct') {
      fetchAllProducts();
    }
  }, [activeTab]);

  const filterBeauticians = (beauticians) => {
    let filtered = beauticians;
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(b => b.status === filterStatus);
    }
    
    if (!searchTerm) return filtered;
    const term = searchTerm.toLowerCase();
    return filtered.filter(b => 
      b.fullName?.toLowerCase().includes(term) ||
      b.email?.toLowerCase().includes(term) ||
      b.specialty?.toLowerCase().includes(term) ||
      b.phone?.toLowerCase().includes(term) ||
      b.location?.toLowerCase().includes(term)
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  const stats = [
    { 
      label: 'Total Beauticians', 
      value: allBeauticians.length, 
      change: '+12%', 
      trend: 'up',
      icon: Users, 
      color: 'from-violet-500 to-purple-600',
      bgColor: 'bg-violet-50',
      iconColor: 'text-violet-600'
    },
    { 
      label: 'Pending Review', 
      value: pendingBeauticians.length, 
      change: `${pendingBeauticians.length} awaiting`, 
      trend: 'neutral',
      icon: Clock, 
      color: 'from-amber-500 to-orange-600',
      bgColor: 'bg-amber-50',
      iconColor: 'text-amber-600'
    },
    { 
      label: 'Approved', 
      value: approvedBeauticians.length, 
      change: '+8% this month', 
      trend: 'up',
      icon: CheckCircle, 
      color: 'from-emerald-500 to-green-600',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600'
    },
    { 
      label: 'Rejected', 
      value: rejectedBeauticians.length, 
      change: 'Quality control', 
      trend: 'neutral',
      icon: XCircle, 
      color: 'from-rose-500 to-red-600',
      bgColor: 'bg-rose-50',
      iconColor: 'text-rose-600'
    },
  ];

  const BeauticianDetailsModal = ({ beautician, onClose }) => {
    if (!beautician) return null;
    
    // Debug logging to help see what data we have
    console.log('Beautician data:', beautician);
    console.log('Profile pic:', beautician.profilepic);
    console.log('Certifications array:', beautician.certifications);
    console.log('Portfolio array:', beautician.portfolio);
    console.log('Services:', beautician.services);
    
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn" onClick={onClose}>
        <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-hidden shadow-2xl animate-slideUp" onClick={e => e.stopPropagation()}>
          {/* Header with gradient */}
          <div className="relative bg-gradient-to-r from-violet-600 to-purple-600 px-8 py-6">
            <div className="absolute inset-0 bg-grid-white/10"></div>
            <div className="relative flex justify-between items-center">
              <div className="flex items-center space-x-4">
                {beautician.profilepic ? (
                  <img 
                    src={`${serverURL}/uploads/${beautician.profilepic}`}
                    alt={beautician.fullName}
                    className="w-20 h-20 rounded-2xl object-cover border-4 border-white/30 shadow-lg"
                  />
                ) : (
                  <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white font-bold text-2xl border-4 border-white/30 shadow-lg">
                    {getInitials(beautician.fullName)}
                  </div>
                )}
                <div>
                  <h2 className="text-3xl font-bold text-white">{beautician.fullName}</h2>
                  <p className="text-white/90 text-base font-medium mt-1">{beautician.specialty || 'Beauty Professional'}</p>
                </div>
              </div>
              <button onClick={onClose} className="text-white/80 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-full">
                <XCircle className="w-7 h-7" />
              </button>
            </div>
          </div>
          
          <div className="overflow-y-auto max-h-[calc(90vh-140px)] p-8 space-y-6">
            {/* Status and Metadata */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl p-5 border border-violet-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Shield className="w-5 h-5 text-violet-600" />
                  <span className="text-sm font-semibold text-gray-600">Status</span>
                </div>
                <span className={`inline-block px-4 py-2 rounded-xl text-sm font-bold ${
                  beautician.status === 'approved' ? 'bg-emerald-500 text-white' :
                  beautician.status === 'rejected' ? 'bg-rose-500 text-white' :
                  'bg-amber-500 text-white'
                }`}>
                  {beautician.status?.charAt(0).toUpperCase() + beautician.status?.slice(1)}
                </span>
              </div>
              
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-5 border border-blue-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-semibold text-gray-600">Applied On</span>
                </div>
                <p className="text-sm font-bold text-gray-900">{formatDate(beautician.createdAt)}</p>
              </div>

              <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-5 border border-emerald-200">
                <div className="flex items-center space-x-2 mb-2">
                  <User className="w-5 h-5 text-emerald-600" />
                  <span className="text-sm font-semibold text-gray-600">ID</span>
                </div>
                <p className="text-xs font-mono font-bold text-gray-900 break-all">{beautician._id}</p>
              </div>
            </div>

            {/* Contact Information Section */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border-2 border-gray-200">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <Phone className="w-6 h-6 mr-2 text-violet-600" />
                Contact Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-violet-100 rounded-lg">
                      <Mail className="w-5 h-5 text-violet-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-gray-500 mb-1">Email Address</p>
                      <p className="text-sm font-bold text-gray-900 break-all">{beautician.email}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-violet-100 rounded-lg">
                      <Phone className="w-5 h-5 text-violet-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-gray-500 mb-1">Phone Number</p>
                      <p className="text-sm font-bold text-gray-900">{beautician.phone || 'Not provided'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {beautician.location && (
                <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm mt-4">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-violet-100 rounded-lg">
                      <MapPin className="w-5 h-5 text-violet-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-gray-500 mb-1">Location</p>
                      <p className="text-sm font-bold text-gray-900">{beautician.location}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Professional Information Section */}
            <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl p-6 border-2 border-violet-200">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <Briefcase className="w-6 h-6 mr-2 text-violet-600" />
                Professional Details
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {beautician.specialty && (
                  <div className="bg-white rounded-xl p-5 border border-violet-200 shadow-sm">
                    <div className="flex items-center space-x-2 mb-2">
                      <Sparkles className="w-5 h-5 text-violet-600" />
                      <h4 className="font-bold text-gray-900">Specialty</h4>
                    </div>
                    <p className="text-sm text-gray-700 font-medium">{beautician.specialty}</p>
                  </div>
                )}
                
                {beautician.experience && (
                  <div className="bg-white rounded-xl p-5 border border-violet-200 shadow-sm">
                    <div className="flex items-center space-x-2 mb-2">
                      <Briefcase className="w-5 h-5 text-violet-600" />
                      <h4 className="font-bold text-gray-900">Experience</h4>
                    </div>
                    <p className="text-sm text-gray-700 font-medium">{beautician.experience}</p>
                  </div>
                )}
                
                {beautician.priceRange && (
                  <div className="bg-white rounded-xl p-5 border border-violet-200 shadow-sm md:col-span-2">
                    <div className="flex items-center space-x-2 mb-2">
                      <DollarSign className="w-5 h-5 text-violet-600" />
                      <h4 className="font-bold text-gray-900">Price Range</h4>
                    </div>
                    <p className="text-sm text-gray-700 font-medium">{beautician.priceRange}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Bio/Description */}
            {beautician.bio && (
              <div className="bg-white rounded-2xl p-6 border-2 border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <FileText className="w-6 h-6 mr-2 text-violet-600" />
                  About
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed">{beautician.bio}</p>
              </div>
            )}

            {/* Additional Details (if available) */}
            {(beautician.services?.length > 0 || beautician.availability?.length > 0) && (
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border-2 border-blue-200">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Star className="w-6 h-6 mr-2 text-blue-600" />
                  Service Details
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {beautician.services && beautician.services.length > 0 && (
                    <div className="bg-white rounded-xl p-5 border border-blue-200">
                      <p className="text-xs font-semibold text-gray-500 mb-2">Services Offered</p>
                      <div className="flex flex-wrap gap-2">
                        {beautician.services.map((service, idx) => (
                          <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                            {service}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {beautician.availability && beautician.availability.length > 0 && (
                    <div className="bg-white rounded-xl p-5 border border-blue-200">
                      <p className="text-xs font-semibold text-gray-500 mb-2">Availability</p>
                      <div className="flex flex-wrap gap-2">
                        {beautician.availability.map((day, idx) => (
                          <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Documents Section */}
            {beautician.profilepic && (
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border-2 border-amber-200">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <ImageIcon className="w-6 h-6 mr-2 text-amber-600" />
                  Profile Photo
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="group relative overflow-hidden rounded-2xl border-2 border-amber-200 hover:border-amber-400 transition-all shadow-lg">
                    <img 
                      src={`${serverURL}/uploads/${beautician.profilepic}`} 
                      alt="Profile" 
                      className="w-full h-56 object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                      <div className="text-white">
                        <p className="font-bold text-lg">Profile Image</p>
                        <p className="text-xs text-white/80">Main profile photo</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Certificates Section */}
            {beautician.certifications && beautician.certifications.length > 0 && (
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border-2 border-emerald-200">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Award className="w-6 h-6 mr-2 text-emerald-600" />
                  Professional Certifications
                  <span className="ml-3 px-3 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full">
                    {beautician.certifications.length}
                  </span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {beautician.certifications.map((cert, index) => {
                    const isImage = cert.match(/\.(jpg|jpeg|png|gif|webp)$/i);
                    return (
                      <div key={index} className="relative overflow-hidden rounded-2xl border-2 border-emerald-200 hover:border-emerald-400 transition-all shadow-lg hover:shadow-xl bg-white">
                        {isImage ? (
                          <div className="group">
                            <img 
                              src={`${serverURL}/uploads/${cert}`} 
                              alt={`Certification ${index + 1}`}
                              className="w-full h-56 object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                              <div className="text-white w-full">
                                <p className="font-bold text-lg">Certification {index + 1}</p>
                                <a 
                                  href={`${serverURL}/uploads/${cert}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center mt-2 text-sm text-white hover:text-emerald-300"
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  View Full Size
                                </a>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="p-6 flex flex-col items-center justify-center h-56">
                            <Award className="w-16 h-16 text-emerald-600 mb-3" />
                            <p className="text-base font-bold text-gray-900 mb-2 text-center">Certification {index + 1}</p>
                            <p className="text-xs text-gray-600 mb-4 text-center">Professional document</p>
                            <a 
                              href={`${serverURL}/uploads/${cert}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-sm font-bold transition-all hover:scale-105"
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Download
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Portfolio Section */}
            {beautician.portfolio && beautician.portfolio.length > 0 && (
              <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-6 border-2 border-pink-200">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Sparkles className="w-6 h-6 mr-2 text-pink-600" />
                  Portfolio Gallery
                  <span className="ml-3 px-3 py-1 bg-pink-500 text-white text-xs font-bold rounded-full">
                    {beautician.portfolio.length}
                  </span>
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {beautician.portfolio.map((item, index) => {
                    const isImage = item.match(/\.(jpg|jpeg|png|gif|webp)$/i);
                    return (
                      <div key={index} className="group relative overflow-hidden rounded-2xl border-2 border-pink-200 hover:border-pink-400 transition-all shadow-lg hover:shadow-xl aspect-square">
                        {isImage ? (
                          <>
                            <img 
                              src={`${serverURL}/uploads/${item}`} 
                              alt={`Portfolio ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end p-4">
                              <p className="text-white font-bold text-sm mb-2">Work Sample {index + 1}</p>
                              <a 
                                href={`${serverURL}/uploads/${item}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-3 py-1.5 bg-pink-600 text-white rounded-lg hover:bg-pink-700 text-xs font-bold transition-all"
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                View
                              </a>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full bg-white p-4">
                            <ImageIcon className="w-12 h-12 text-pink-600 mb-2" />
                            <p className="text-xs font-bold text-gray-900 mb-2 text-center">Portfolio {index + 1}</p>
                            <a 
                              href={`${serverURL}/uploads/${item}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center px-3 py-1.5 bg-pink-600 text-white rounded-lg hover:bg-pink-700 text-xs font-bold transition-all"
                            >
                              <Download className="w-3 h-3 mr-1" />
                              View
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="border-t-2 pt-6 flex justify-end space-x-3">
              {beautician.status === 'pending' && (
                <>
                  <button
                    onClick={() => handleBeauticianStatus(beautician._id, 'rejected')}
                    disabled={loading}
                    className="px-8 py-4 bg-rose-50 text-rose-700 rounded-2xl hover:bg-rose-100 transition-all disabled:opacity-50 font-bold border-2 border-rose-300 hover:scale-105"
                  >
                    <XCircle className="w-5 h-5 inline mr-2" />
                    Reject Application
                  </button>
                  <button
                    onClick={() => handleBeauticianStatus(beautician._id, 'approved')}
                    disabled={loading}
                    className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-2xl hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 font-bold"
                  >
                    <CheckCircle className="w-5 h-5 inline mr-2" />
                    Approve Application
                  </button>
                </>
              )}
              {beautician.status === 'approved' && (
                <button
                  onClick={() => handleBeauticianStatus(beautician._id, 'rejected')}
                  disabled={loading}
                  className="px-8 py-4 bg-rose-50 text-rose-700 rounded-2xl hover:bg-rose-100 transition-all disabled:opacity-50 font-bold hover:scale-105"
                >
                  <XCircle className="w-5 h-5 inline mr-2" />
                  Revoke Approval
                </button>
              )}
              {beautician.status === 'rejected' && (
                <button
                  onClick={() => handleBeauticianStatus(beautician._id, 'approved')}
                  disabled={loading}
                  className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-2xl hover:shadow-xl transition-all disabled:opacity-50 font-bold hover:scale-105"
                >
                  <CheckCircle className="w-5 h-5 inline mr-2" />
                  Approve
                </button>
              )}
              <button
                onClick={() => handleDeleteBeautician(beautician._id, beautician.fullName)}
                disabled={loading}
                className="px-8 py-4 bg-gray-50 text-rose-600 rounded-2xl hover:bg-rose-50 transition-all disabled:opacity-50 font-bold border-2 border-gray-300 hover:scale-105"
              >
                <Trash2 className="w-5 h-5 inline mr-2" />
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const BeauticianCard = ({ beautician, showActions = true }) => (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl p-6 border-2 border-gray-100 hover:border-violet-200 transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-4 flex-1">
          <div className="relative">
            {beautician.profilepic ? (
              <img 
                src={`${serverURL}/uploads/${beautician.profilepic}`}
                alt={beautician.fullName}
                className="w-16 h-16 rounded-2xl object-cover shadow-lg"
              />
            ) : (
              <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                {getInitials(beautician.fullName)}
              </div>
            )}
            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white ${
              beautician.status === 'approved' ? 'bg-emerald-500' :
              beautician.status === 'rejected' ? 'bg-rose-500' :
              'bg-amber-500'
            }`}></div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg mb-2 text-gray-900">{beautician.fullName}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center text-gray-600">
                <Mail className="w-4 h-4 mr-2 flex-shrink-0 text-violet-500" />
                <span className="truncate">{beautician.email}</span>
              </div>
              {beautician.phone && (
                <div className="flex items-center text-gray-600">
                  <Phone className="w-4 h-4 mr-2 flex-shrink-0 text-violet-500" />
                  <span>{beautician.phone}</span>
                </div>
              )}
              {beautician.specialty && (
                <div className="flex items-center">
                  <Sparkles className="w-4 h-4 mr-2 flex-shrink-0 text-violet-500" />
                  <span className="text-violet-600 font-semibold">{beautician.specialty}</span>
                </div>
              )}
            </div>
            <div className="mt-3 flex items-center text-xs text-gray-500">
              <Calendar className="w-3.5 h-3.5 mr-1" />
              {formatDate(beautician.createdAt)}
            </div>
          </div>
        </div>
        
        {showActions && (
          <div className="flex flex-col space-y-2 ml-4">
            <button 
              onClick={() => setSelectedBeautician(beautician)} 
              className="p-2.5 text-violet-600 hover:bg-violet-50 rounded-xl transition-all hover:scale-110"
              title="View Details"
            >
              <Eye className="w-5 h-5" />
            </button>
            {beautician.status === 'pending' && (
              <>
                <button
                  onClick={() => handleBeauticianStatus(beautician._id, 'approved')}
                  disabled={loading}
                  className="p-2.5 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all hover:scale-110 disabled:opacity-50"
                  title="Approve"
                >
                  <CheckCircle className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleBeauticianStatus(beautician._id, 'rejected')}
                  disabled={loading}
                  className="p-2.5 text-rose-600 hover:bg-rose-50 rounded-xl transition-all hover:scale-110 disabled:opacity-50"
                  title="Reject"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </>
            )}
            <button
              onClick={() => handleDeleteBeautician(beautician._id, beautician.fullName)}
              disabled={loading}
              className="p-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-all hover:scale-110 disabled:opacity-50"
              title="Delete"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <header className="relative bg-white/80 backdrop-blur-lg shadow-lg sticky top-0 z-40 border-b-2 border-violet-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 bg-gradient-to-br from-violet-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Activity className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Admin Dashboard
                </h1>
                <p className="text-sm text-gray-600 mt-1 font-medium">Manage your beauty professionals</p>
              </div>
            </div>
            
            <button
              onClick={handleAddProduct}
              className="group relative px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 overflow-hidden"
            >
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity"></div>
              <div className="relative flex items-center space-x-3">
                <Plus className="w-6 h-6" />
                <span className="font-bold text-lg">Add New Product</span>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Error Alert */}
      {error && (
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 mt-6">
          <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-6 flex items-start shadow-lg">
            <AlertCircle className="w-6 h-6 text-rose-600 mr-4 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-bold text-rose-900 mb-1">Connection Error</h3>
              <p className="text-sm text-rose-700">{error}</p>
              <button 
                onClick={fetchAllBeauticians} 
                className="mt-3 inline-flex items-center text-sm text-rose-600 hover:text-rose-800 font-semibold"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry Connection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <nav className="relative max-w-7xl mx-auto px-6 lg:px-8 mt-8">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-2 shadow-lg border-2 border-gray-100 inline-flex">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-8 py-3 rounded-xl font-bold transition-all ${
              activeTab === 'overview'
                ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('beauticians')}
            className={`px-8 py-3 rounded-xl font-bold transition-all ${
              activeTab === 'beauticians'
                ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            All Applications
          </button>
          <button
            onClick={() => setActiveTab('removeProduct')}
            className={`px-8 py-3 rounded-xl font-bold transition-all ${
              activeTab === 'removeProduct'
                ? 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-lg'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            Remove Product
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <div key={index} className={`${stat.bgColor} rounded-3xl p-8 border-2 border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer animate-slideUp`} style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="flex items-center justify-between mb-6">
                    <div className={`p-3 ${stat.bgColor} rounded-2xl`}>
                      <stat.icon className={`w-8 h-8 ${stat.iconColor}`} />
                    </div>
                    {stat.trend === 'up' && (
                      <div className="flex items-center text-emerald-600 text-sm font-semibold">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        {stat.change}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-2">{stat.label}</p>
                    <p className={`text-4xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>{stat.value}</p>
                    {stat.trend === 'neutral' && (
                      <p className="text-xs text-gray-500 mt-2">{stat.change}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Activity Chart Placeholder */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-8 border-2 border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Application Trends</h2>
                  <p className="text-sm text-gray-600 mt-1">Monthly overview of beautician applications</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="px-4 py-2 bg-violet-50 text-violet-600 rounded-xl font-semibold hover:bg-violet-100 transition-colors">
                    Last 30 Days
                  </button>
                </div>
              </div>
              <div className="h-64 bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl flex items-center justify-center border-2 border-violet-100">
                <div className="text-center">
                  <BarChart3 className="w-16 h-16 text-violet-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">Analytics visualization coming soon</p>
                </div>
              </div>
            </div>

            {/* Pending Applications Preview */}
            {pendingBeauticians.length > 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-8 border-2 border-amber-200">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                      <Clock className="w-7 h-7 mr-3 text-amber-500" />
                      Pending Applications
                    </h2>
                    <p className="text-sm text-gray-600 mt-2 ml-10">
                      {pendingBeauticians.length} {pendingBeauticians.length === 1 ? 'application' : 'applications'} awaiting your review
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('beauticians')}
                    className="px-6 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-all hover:scale-105 shadow-lg"
                  >
                    Review All →
                  </button>
                </div>
                <div className="grid gap-6">
                  {pendingBeauticians.slice(0, 3).map((b, idx) => (
                    <div key={b._id} className="animate-slideUp" style={{ animationDelay: `${idx * 100}ms` }}>
                      <BeauticianCard beautician={b} showActions={true} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'removeProduct' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-8 border-2 border-rose-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-rose-100 rounded-2xl">
                    <Trash2 className="w-7 h-7 text-rose-600" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900">Remove Products</h2>
                    <p className="text-sm text-gray-500 mt-1">
                      <span className="font-semibold text-rose-600">{allProducts.length}</span> products listed on the platform
                    </p>
                  </div>
                </div>
                <button
                  onClick={fetchAllProducts}
                  className="flex items-center space-x-2 px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 font-semibold transition-all"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {loading && (
              <div className="flex justify-center py-20">
                <div className="text-center">
                  <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="absolute inset-0 border-4 border-rose-200 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-t-rose-500 rounded-full animate-spin"></div>
                  </div>
                  <p className="text-gray-600 font-semibold text-lg">Loading products...</p>
                </div>
              </div>
            )}

            {!loading && allProducts.length === 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-20 text-center border-2 border-gray-100">
                <Trash2 className="w-24 h-24 text-gray-300 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No Products Found</h3>
                <p className="text-gray-600">There are no products to remove.</p>
              </div>
            )}

            {!loading && allProducts.length > 0 && (
              <div className="grid gap-4">
                {allProducts.map((product, idx) => (
                  <div
                    key={product._id}
                    className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border-2 border-gray-100 hover:border-rose-200 transition-all duration-300 p-5 flex items-center justify-between animate-slideUp"
                    style={{ animationDelay: `${idx * 40}ms` }}
                  >
                    <div className="flex items-center space-x-5">
                      {product.image ? (
                        <img
                          src={`${serverURL}/uploads/products/${product.image}`}
                          alt={product.name}
                          className="w-16 h-16 rounded-2xl object-cover shadow-md border border-gray-100"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-md">
                          <Sparkles className="w-7 h-7 text-white" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">{product.name}</h3>
                        <p className="text-sm text-pink-600 font-semibold">{product.brand}</p>
                        <div className="flex items-center space-x-3 mt-1">
                          <span className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium">
                            {product.category}
                          </span>
                          <span className="text-sm font-bold text-gray-800">${product.price?.toFixed(2)}</span>
                          {product.stock > 0 ? (
                            <span className="text-xs text-emerald-600 font-medium">In Stock ({product.stock})</span>
                          ) : (
                            <span className="text-xs text-red-500 font-medium">Out of Stock</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveProduct(product._id, product.name)}
                      disabled={loading}
                      className="flex items-center space-x-2 px-6 py-3 bg-rose-50 text-rose-600 border-2 border-rose-200 rounded-xl hover:bg-rose-500 hover:text-white hover:border-rose-500 transition-all font-bold disabled:opacity-50 hover:scale-105 flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Remove</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'beauticians' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Filters & Search Bar */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-8 border-2 border-gray-100">
              <div className="flex flex-col lg:flex-row lg:justify-between gap-6">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">All Applications</h2>
                  <p className="text-sm text-gray-600">
                    <span className="text-amber-600 font-bold">{pendingBeauticians.length} pending</span>
                    {' • '}
                    <span className="text-emerald-600 font-bold">{approvedBeauticians.length} approved</span>
                    {' • '}
                    <span className="text-gray-700 font-bold">{allBeauticians.length} total</span>
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="Search by name, email, specialization..." 
                      value={searchTerm} 
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 w-full font-medium transition-all" 
                    />
                  </div>
                  
                  <div className="relative">
                    <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select 
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="pl-12 pr-8 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 font-medium appearance-none bg-white cursor-pointer"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {loading && (
              <div className="flex justify-center py-20">
                <div className="text-center">
                  <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="absolute inset-0 border-4 border-violet-200 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-t-violet-600 rounded-full animate-spin"></div>
                  </div>
                  <p className="text-gray-600 font-semibold text-lg">Loading beauticians...</p>
                </div>
              </div>
            )}

            {!loading && filterBeauticians(allBeauticians).length === 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-20 text-center border-2 border-gray-100">
                <Search className="w-24 h-24 text-gray-300 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No Results Found</h3>
                <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
              </div>
            )}

            {!loading && filterBeauticians(allBeauticians).length > 0 && (
              <div className="grid gap-6">
                {filterBeauticians(allBeauticians).map((b, idx) => (
                  <div key={b._id} className="animate-slideUp" style={{ animationDelay: `${idx * 50}ms` }}>
                    <BeauticianCard beautician={b} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {selectedBeautician && (
        <BeauticianDetailsModal 
          beautician={selectedBeautician} 
          onClose={() => setSelectedBeautician(null)} 
        />
      )}

      <style jsx> {`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -20px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(20px, 20px) scale(1.05); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out;
        }
        
        .animate-slideUp {
          animation: slideUp 0.6s ease-out forwards;
          opacity: 0;
        }
        
        .animate-blob {
          animation: blob 7s infinite;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
