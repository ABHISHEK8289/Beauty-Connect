import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Sparkles, MapPin, Star, Clock, Phone, Mail, Edit3, X, Save,
  Camera, Plus, Trash2, LogOut, ChevronLeft, Award, Briefcase,
  CheckCircle, AlertCircle, Upload, Eye, EyeOff
} from 'lucide-react';
import {
  getBeauticianByIdAPI,
  updateBeauticianProfileAPI,
  changeBeauticianPasswordAPI,
  addPortfolioImagesAPI,
  deletePortfolioImageAPI,
  getPortfolioImagesAPI
} from '../services/allAPI';
import serverURL from '../services/serverURL';

// ─── Constants ───────────────────────────────────────────────────────────────
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const PRICE_RANGES = ['$', '$$', '$$$', '$$$$'];
const SPECIALTIES = [
  'Makeup Artist', 'Hair Stylist', 'Nail Technician', 'Skin Care Specialist',
  'Bridal Specialist', 'Eyebrow Artist', 'Lash Technician', 'Spa Therapist'
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

// Safely retrieves the JWT token string from sessionStorage.
// Handles cases where the token was stored as a plain string OR as a JSON object.
const getToken = () => {
  const raw = sessionStorage.getItem('beauticianToken');
  // DEBUG: open browser Console tab to see these logs
  console.log('[DEBUG] sessionStorage keys:', Object.keys(sessionStorage));
  console.log('[DEBUG] beauticianToken raw value:', raw);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.token) return parsed.token;
    if (typeof parsed === 'string') return parsed;
  } catch {
    // raw is already a plain string token
  }
  return raw;
};

const getStoredBeautician = () => {
  try { return JSON.parse(sessionStorage.getItem('beauticianData')); } catch { return null; }
};

function Toast({ message, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl text-white text-sm font-medium transition-all
      ${type === 'success' ? 'bg-gradient-to-r from-emerald-500 to-teal-600' : 'bg-gradient-to-r from-rose-500 to-pink-600'}`}>
      {type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
      {message}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X className="w-4 h-4" /></button>
    </div>
  );
}

// ─── Edit Profile Modal ───────────────────────────────────────────────────────
function EditProfileModal({ beautician, token, onClose, onSaved }) {
  const [form, setForm] = useState({
    fullName: beautician.fullName || '',
    phone: beautician.phone || '',
    location: beautician.location || '',
    specialty: beautician.specialty || '',
    experience: beautician.experience || '',
    bio: beautician.bio || '',
    priceRange: beautician.priceRange || '$',
    services: beautician.services?.join(', ') || '',
    availability: beautician.availability || [],
  });
  const [newProfilePic, setNewProfilePic] = useState(null);
  const [previewPic, setPreviewPic] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const handleField = (key, val) => { setForm(f => ({ ...f, [key]: val })); setError(''); };

  const toggleDay = (day) => {
    setForm(f => ({
      ...f,
      availability: f.availability.includes(day)
        ? f.availability.filter(d => d !== day)
        : [...f.availability, day]
    }));
  };

  const handlePicChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setNewProfilePic(file);
    setPreviewPic(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!form.fullName.trim()) { setError('Full name is required.'); return; }
    if (!token) { setError('Session expired. Please log in again.'); return; }
    setSaving(true);
    try {
      const fd = new FormData();
      const servicesArr = form.services.split(',').map(s => s.trim()).filter(Boolean);
      fd.append('data', JSON.stringify({
        fullName: form.fullName,
        phone: form.phone,
        location: form.location,
        specialty: form.specialty,
        experience: form.experience,
        bio: form.bio,
        priceRange: form.priceRange,
        services: servicesArr,
        availability: form.availability,
      }));
      if (newProfilePic) fd.append('profilepic', newProfilePic);
      // For FormData (fetch-based): only pass Authorization — DO NOT set Content-Type
      // The browser automatically sets multipart/form-data with the correct boundary
      const reqHeader = { "Authorization": `Bearer ${token}` };
      const res = await updateBeauticianProfileAPI(beautician._id, fd, reqHeader);
      const data = await res.json();
      if (data.success) {
        sessionStorage.setItem('beauticianData', JSON.stringify(data.data || data.beautician));
        onSaved(data.data || data.beautician);
      } else {
        setError(data.message || 'Update failed.');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center p-4 pt-12 bg-black/50 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden mb-12">
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Edit3 className="w-6 h-6 text-white" />
            <h2 className="text-xl font-bold text-white">Edit Profile</h2>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white"><X className="w-6 h-6" /></button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          {/* Profile Picture */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={previewPic || (beautician.profilepic ? (beautician.profilepic.startsWith('http') ? beautician.profilepic : `${serverURL}/uploads/${beautician.profilepic}`) : '/default-avatar.png')}
                alt="Profile"
                className="w-20 h-20 rounded-2xl object-cover border-4 border-pink-100"
              />
              <button
                onClick={() => fileRef.current.click()}
                className="absolute -bottom-1 -right-1 bg-pink-500 text-white rounded-full p-1.5 shadow-md hover:bg-pink-600"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePicChange} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700">Profile Photo</p>
              <p className="text-xs text-gray-400 mt-0.5">Click the camera icon to update</p>
            </div>
          </div>

          {/* Two-column grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Full Name *', key: 'fullName', type: 'text', placeholder: 'Jane Smith' },
              { label: 'Phone', key: 'phone', type: 'tel', placeholder: '+91 98765 43210' },
              { label: 'Location', key: 'location', type: 'text', placeholder: 'Mumbai, India' },
              { label: 'Experience', key: 'experience', type: 'text', placeholder: '5 years' },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key}>
                <label className="block text-sm font-semibold text-gray-700 mb-1">{label}</label>
                <input
                  type={type}
                  value={form[key]}
                  onChange={e => handleField(key, e.target.value)}
                  placeholder={placeholder}
                  className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:border-pink-400 focus:outline-none"
                />
              </div>
            ))}
          </div>

          {/* Specialty */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Specialty</label>
            <select
              value={form.specialty}
              onChange={e => handleField('specialty', e.target.value)}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:border-pink-400 focus:outline-none bg-white"
            >
              <option value="">Select specialty</option>
              {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Bio</label>
            <textarea
              value={form.bio}
              onChange={e => handleField('bio', e.target.value)}
              placeholder="Describe your expertise and style..."
              rows={3}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:border-pink-400 focus:outline-none resize-none"
            />
          </div>

          {/* Services */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Services <span className="font-normal text-gray-400">(comma-separated)</span></label>
            <input
              type="text"
              value={form.services}
              onChange={e => handleField('services', e.target.value)}
              placeholder="Bridal Makeup, Party Makeup, HD Makeup"
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:border-pink-400 focus:outline-none"
            />
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Price Range</label>
            <div className="flex gap-2">
              {PRICE_RANGES.map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleField('priceRange', p)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all
                    ${form.priceRange === p
                      ? 'bg-pink-500 border-pink-500 text-white'
                      : 'border-gray-200 text-gray-600 hover:border-pink-300'}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Availability</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border-2 transition-all
                    ${form.availability.includes(day)
                      ? 'bg-purple-500 border-purple-500 text-white'
                      : 'border-gray-200 text-gray-600 hover:border-purple-300'}`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Change Password Modal ────────────────────────────────────────────────────
function ChangePasswordModal({ beauticianId, token, onClose, onSuccess }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setError('All fields are required.'); return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('New passwords do not match.'); return;
    }
    if (form.newPassword.length < 6) {
      setError('New password must be at least 6 characters.'); return;
    }
    setSaving(true);
    try {
      // commonAPI-based call: must include Content-Type + Authorization
      const reqHeader = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      };
      const res = await changeBeauticianPasswordAPI(beauticianId, {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      }, reqHeader);
      if (res.data?.success) { onSuccess(); }
      else { setError(res.data?.message || 'Password change failed.'); }
    } catch (err) {
      setError(err?.response?.data?.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  const PasswordInput = ({ label, field }) => (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <input
          type={show[field] ? 'text' : 'password'}
          value={form[field]}
          onChange={e => { setForm(f => ({ ...f, [field]: e.target.value })); setError(''); }}
          className="w-full px-3 py-2.5 pr-10 border-2 border-gray-200 rounded-xl text-sm focus:border-pink-400 focus:outline-none"
        />
        <button type="button" onClick={() => setShow(s => ({ ...s, [field]: !s[field] }))}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
          {show[field] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Change Password</h2>
          <button onClick={onClose} className="text-white/80 hover:text-white"><X className="w-6 h-6" /></button>
        </div>
        <div className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}
          <PasswordInput label="Current Password" field="current" />
          <PasswordInput label="New Password" field="new" />
          <PasswordInput label="Confirm New Password" field="confirm" />
        </div>
        <div className="px-6 pb-6 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60">
            {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
            Update Password
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Profile Component ───────────────────────────────────────────────────
function BeauticianProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [beautician, setBeautician] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('about');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [uploadingPortfolio, setUploadingPortfolio] = useState(false);
  const portfolioRef = useRef();

  const token = getToken();
  const storedBeautician = getStoredBeautician();
  const isOwner = storedBeautician?._id === id;

  const showToast = (message, type = 'success') => setToast({ message, type });

  useEffect(() => {
    fetchBeautician();
    fetchPortfolio();
  }, [id]);

  const fetchBeautician = async () => {
    try {
      const res = await getBeauticianByIdAPI(id);
      if (res.data?.success) setBeautician(res.data.data || res.data.beautician);
      else navigate('/');
    } catch {
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchPortfolio = async () => {
    try {
      const res = await getPortfolioImagesAPI(id);
      if (res.data?.success) setPortfolio(res.data.portfolio || []);
    } catch { /* ignore */ }
  };

  const handleProfileSaved = (updated) => {
    setBeautician(updated);
    setShowEditModal(false);
    showToast('Profile updated successfully!');
  };

  const handlePasswordChanged = () => {
    setShowPasswordModal(false);
    showToast('Password changed successfully!');
  };

  const handleAddPortfolio = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    if (portfolio.length + files.length > 20) {
      showToast('You can have at most 20 portfolio images.', 'error'); return;
    }
    if (!token) { showToast('Session expired. Please log in again.', 'error'); return; }
    setUploadingPortfolio(true);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('portfolio', f));
      // fetch-based FormData: only Authorization, let browser handle Content-Type
      const reqHeader = { "Authorization": `Bearer ${token}` };
      const res = await addPortfolioImagesAPI(id, fd, reqHeader);
      const data = await res.json();
      if (data.success) {
        setPortfolio(data.data.portfolio || []);
        showToast('Portfolio images added!');
      } else {
        showToast(data.message || 'Failed to add images.', 'error');
      }
    } catch {
      showToast('Upload failed.', 'error');
    } finally {
      setUploadingPortfolio(false);
    }
  };

  const handleDeletePortfolio = async (filename) => {
    if (!window.confirm('Delete this image?')) return;
    try {
      // commonAPI-based: must include Content-Type + Authorization
      const reqHeader = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      };
      const res = await deletePortfolioImageAPI(id, filename, reqHeader);
      if (res.data?.success) {
        setPortfolio(p => p.filter(img => (img.filename || img) !== filename));
        showToast('Image removed.');
      } else {
        showToast('Could not delete image.', 'error');
      }
    } catch {
      showToast('Delete failed.', 'error');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('beauticianToken');
    sessionStorage.removeItem('beauticianData');
    navigate('/beautician-login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!beautician) return null;

  const SERVER_BASE_URL = serverURL;
  const buildImageUrl = (f) => !f ? '/default-avatar.png' : f.startsWith('http') ? f : `${SERVER_BASE_URL}/uploads/${f}`;
  const profileSrc = buildImageUrl(beautician.profilepic);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Top Nav */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-pink-100 px-4 py-3 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 hover:text-pink-500 transition-colors text-sm font-medium">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-pink-500" />
          <span className="font-bold text-gray-800 text-sm">Beautician Profile</span>
        </div>
        {isOwner && (
          <button onClick={handleLogout} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-rose-500 transition-colors font-medium">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        )}
      </nav>

      {/* Hero Banner */}
      <div className="relative h-48 bg-gradient-to-r from-pink-400 via-purple-500 to-indigo-500 overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        <div className="absolute inset-0 flex items-end px-6 pb-0">
          {/* Status badge */}
          <div className="mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide
              ${beautician.status === 'approved' ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-400/40'
                : beautician.status === 'pending' ? 'bg-yellow-400/20 text-yellow-100 border border-yellow-400/40'
                : 'bg-red-400/20 text-red-100 border border-red-400/40'}`}>
              {beautician.status || 'Pending'}
            </span>
          </div>
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="max-w-4xl mx-auto px-4 -mt-16 relative z-10">
        <div className="bg-white rounded-3xl shadow-xl p-6">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            {/* Avatar */}
            <div className="relative shrink-0">
              <img
                src={profileSrc}
                alt={beautician.fullName}
                className="w-28 h-28 rounded-2xl object-cover border-4 border-white shadow-lg"
              />
              {beautician.status === 'approved' && (
                <div className="absolute -bottom-1.5 -right-1.5 bg-emerald-400 rounded-full p-1 shadow">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{beautician.fullName}</h1>
                  <p className="text-pink-600 font-semibold text-sm mt-0.5">{beautician.specialty}</p>
                </div>
                {isOwner && (
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => setShowEditModal(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all"
                    >
                      <Edit3 className="w-4 h-4" /> Edit Profile
                    </button>
                    <button
                      onClick={() => setShowPasswordModal(true)}
                      className="flex items-center gap-2 px-4 py-2 border-2 border-gray-200 text-gray-600 text-sm font-semibold rounded-xl hover:border-pink-300 transition-all"
                    >
                      Change Password
                    </button>
                  </div>
                )}
              </div>

              {/* Meta row */}
              <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500">
                {beautician.location && (
                  <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-pink-400" />{beautician.location}</span>
                )}
                {beautician.experience && (
                  <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4 text-purple-400" />{beautician.experience}</span>
                )}
                {beautician.priceRange && (
                  <span className="flex items-center gap-1.5"><Star className="w-4 h-4 text-amber-400" />{beautician.priceRange}</span>
                )}
                {beautician.phone && (
                  <span className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-blue-400" />{beautician.phone}</span>
                )}
                {beautician.email && (
                  <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-rose-400" />{beautician.email}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mt-4 bg-white rounded-2xl p-1.5 shadow-md">
          {['about', 'services', 'portfolio', 'availability'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all capitalize
                ${activeTab === tab
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                  : 'text-gray-500 hover:text-gray-700'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="mt-4 mb-10">

          {/* ABOUT TAB */}
          {activeTab === 'about' && (
            <div className="bg-white rounded-3xl shadow-md p-6 space-y-5">
              <h2 className="text-lg font-bold text-gray-800">About</h2>
              {beautician.bio
                ? <p className="text-gray-600 leading-relaxed">{beautician.bio}</p>
                : <p className="text-gray-400 italic">No bio added yet.</p>
              }

              {/* Certifications */}
              {beautician.certifications?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <Award className="w-4 h-4 text-purple-500" /> Certifications
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {beautician.certifications.map((cert, i) => (
                      <div key={i} className="bg-purple-50 border border-purple-100 rounded-xl p-3 text-center">
                        <Award className="w-5 h-5 text-purple-500 mx-auto mb-1" />
                        <p className="text-xs font-medium text-purple-700">{typeof cert === 'string' ? cert : cert.originalname || `Certificate ${i + 1}`}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SERVICES TAB */}
          {activeTab === 'services' && (
            <div className="bg-white rounded-3xl shadow-md p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Services Offered</h2>
              {beautician.services?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {beautician.services.map((service, i) => (
                    <span key={i} className="px-4 py-2 bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-100 text-pink-700 text-sm font-medium rounded-xl">
                      {service}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 italic">No services listed yet.</p>
              )}
            </div>
          )}

          {/* PORTFOLIO TAB */}
          {activeTab === 'portfolio' && (
            <div className="bg-white rounded-3xl shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-800">Portfolio <span className="text-sm font-normal text-gray-400">({portfolio.length}/20)</span></h2>
                {isOwner && (
                  <button
                    onClick={() => portfolioRef.current.click()}
                    disabled={uploadingPortfolio || portfolio.length >= 20}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg disabled:opacity-50 transition-all"
                  >
                    {uploadingPortfolio
                      ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      : <><Upload className="w-4 h-4" /> Add Photos</>
                    }
                  </button>
                )}
                <input ref={portfolioRef} type="file" accept="image/*" multiple className="hidden" onChange={handleAddPortfolio} />
              </div>

              {portfolio.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {portfolio.map((img, i) => {
                    const src = typeof img === 'string' ? img : img.url || img.path || '';
                    const filename = typeof img === 'string' ? img : img.filename || img.name || '';
                    return (
                      <div key={i} className="relative group rounded-2xl overflow-hidden aspect-square bg-gray-100">
                        <img src={src} alt={`Portfolio ${i + 1}`} className="w-full h-full object-cover" />
                        {isOwner && (
                          <button
                            onClick={() => handleDeletePortfolio(filename)}
                            className="absolute top-1.5 right-1.5 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {isOwner && portfolio.length < 20 && (
                    <button
                      onClick={() => portfolioRef.current.click()}
                      className="aspect-square rounded-2xl border-2 border-dashed border-pink-200 flex flex-col items-center justify-center text-pink-400 hover:border-pink-400 hover:bg-pink-50 transition-all"
                    >
                      <Plus className="w-6 h-6 mb-1" />
                      <span className="text-xs font-medium">Add more</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <Camera className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No portfolio images yet.</p>
                  {isOwner && <p className="text-xs mt-1">Click "Add Photos" to showcase your work.</p>}
                </div>
              )}
            </div>
          )}

          {/* AVAILABILITY TAB */}
          {activeTab === 'availability' && (
            <div className="bg-white rounded-3xl shadow-md p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Weekly Availability</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {DAYS.map(day => {
                  const available = beautician.availability?.includes(day);
                  return (
                    <div key={day} className={`p-4 rounded-2xl text-center border-2 transition-all
                      ${available
                        ? 'bg-gradient-to-b from-purple-50 to-pink-50 border-purple-200'
                        : 'bg-gray-50 border-gray-100 opacity-50'}`}>
                      <Clock className={`w-5 h-5 mx-auto mb-1 ${available ? 'text-purple-500' : 'text-gray-300'}`} />
                      <p className={`text-sm font-semibold ${available ? 'text-purple-700' : 'text-gray-400'}`}>{day}</p>
                      <p className={`text-xs mt-0.5 ${available ? 'text-purple-400' : 'text-gray-300'}`}>
                        {available ? 'Available' : 'Off'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showEditModal && (
        <EditProfileModal
          beautician={beautician}
          token={token}
          onClose={() => setShowEditModal(false)}
          onSaved={handleProfileSaved}
        />
      )}
      {showPasswordModal && (
        <ChangePasswordModal
          beauticianId={beautician._id}
          token={token}
          onClose={() => setShowPasswordModal(false)}
          onSuccess={handlePasswordChanged}
        />
      )}

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

export default BeauticianProfile;
