import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, MessageSquare, Instagram, Facebook, Twitter, CheckCircle } from 'lucide-react';
import Header from '../components/Header';

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    }, 3000);
  };

  const contactInfo = [
    {
      icon: <Phone className="w-6 h-6" />,
      title: 'Phone',
      detail: '+1 (555) 123-4567',
      subDetail: 'Mon-Fri 9am-6pm',
      color: 'from-blue-400 to-blue-600'
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: 'Email',
      detail: 'hello@luxora.com',
      subDetail: 'We reply within 24hrs',
      color: 'from-pink-400 to-pink-600'
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: 'Location',
      detail: '123 Beauty Street',
      subDetail: 'New York, NY 10001',
      color: 'from-purple-400 to-purple-600'
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: 'Working Hours',
      detail: 'Mon - Sat: 9am - 8pm',
      subDetail: 'Sunday: Closed',
      color: 'from-orange-400 to-orange-600'
    }
  ];

  const socialLinks = [
    { icon: <Instagram className="w-6 h-6" />, name: 'Instagram', color: 'hover:bg-pink-500' },
    { icon: <Facebook className="w-6 h-6" />, name: 'Facebook', color: 'hover:bg-blue-500' },
    { icon: <Twitter className="w-6 h-6" />, name: 'Twitter', color: 'hover:bg-sky-500' },
    { icon: <MessageSquare className="w-6 h-6" />, name: 'WhatsApp', color: 'hover:bg-green-500' }
  ];

  return (
    <>
    <Header/>
    <div className="mt-20 min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-pink-500 via-purple-600 to-blue-600 text-white py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(255,255,255,0.1),transparent_50%)]"></div>
        
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="inline-block mb-4 px-4 py-2 bg-white/20 rounded-full backdrop-blur-sm">
            <span className="text-sm font-semibold">💬 We're here to help</span>
          </div>
          <h1 className="text-6xl md:text-7xl font-bold mb-6 animate-fade-in">
            Get in Touch
          </h1>
          <p className="text-xl md:text-2xl opacity-90 max-w-2xl mx-auto">
            Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Contact Info Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 -mt-24 mb-16 relative z-10">
          {contactInfo.map((info, idx) => (
            <div 
              key={idx}
              className="bg-white rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-all transform hover:-translate-y-2 group"
            >
              <div className={`w-14 h-14 bg-gradient-to-br ${info.color} rounded-xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
                {info.icon}
              </div>
              <h3 className="font-bold text-gray-800 mb-2">{info.title}</h3>
              <p className="text-gray-900 font-semibold mb-1">{info.detail}</p>
              <p className="text-gray-500 text-sm">{info.subDetail}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-xl p-8 md:p-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-purple-600 rounded-xl flex items-center justify-center">
                  <Send className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-gray-800">Send us a Message</h2>
                  <p className="text-gray-600">Fill out the form below and we'll get back to you</p>
                </div>
              </div>

              {submitted && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 animate-fade-in">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                  <div>
                    <p className="font-semibold text-green-800">Message Sent Successfully!</p>
                    <p className="text-sm text-green-600">We'll get back to you soon.</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 transition-colors"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 transition-colors"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 transition-colors"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Subject *
                    </label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 transition-colors"
                    >
                      <option value="">Select a subject</option>
                      <option value="general">General Inquiry</option>
                      <option value="products">Product Question</option>
                      <option value="booking">Beautician Booking</option>
                      <option value="support">Customer Support</option>
                      <option value="partnership">Partnership Opportunity</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows="6"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 transition-colors resize-none"
                    placeholder="Tell us how we can help you..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold rounded-xl hover:from-pink-600 hover:to-purple-700 transform hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Send Message
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* FAQ Quick Links */}
            <div className="bg-white rounded-3xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Help</h3>
              <div className="space-y-3">
                {[
                  'How to book an appointment?',
                  'Product return policy',
                  'Beautician verification',
                  'Payment methods'
                ].map((faq, idx) => (
                  <button
                    key={idx}
                    className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-pink-50 rounded-xl transition-colors text-gray-700 hover:text-pink-600 font-medium"
                  >
                    {faq}
                  </button>
                ))}
              </div>
            </div>

            {/* Social Media */}
            <div className="bg-gradient-to-br from-pink-500 to-purple-600 rounded-3xl shadow-xl p-6 text-white">
              <h3 className="text-xl font-bold mb-2">Follow Us</h3>
              <p className="text-white/90 mb-4 text-sm">Stay connected on social media</p>
              <div className="grid grid-cols-2 gap-3">
                {socialLinks.map((social, idx) => (
                  <button
                    key={idx}
                    className={`flex items-center justify-center gap-2 px-4 py-3 bg-white/20 backdrop-blur-sm rounded-xl ${social.color} text-white font-semibold transition-all hover:scale-105`}
                  >
                    {social.icon}
                    <span className="text-sm">{social.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Map Preview */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
              <div className="h-48 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600 font-semibold">123 Beauty Street</p>
                  <p className="text-gray-500 text-sm">New York, NY 10001</p>
                  <button className="mt-3 px-4 py-2 bg-pink-500 text-white rounded-lg text-sm font-semibold hover:bg-pink-600 transition-colors">
                    Get Directions
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 bg-gradient-to-r from-pink-500 via-purple-600 to-blue-600 rounded-3xl shadow-2xl p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">Need Immediate Assistance?</h2>
          <p className="text-xl opacity-90 mb-8">Our customer support team is available 24/7</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button className="px-8 py-4 bg-white text-pink-600 font-bold rounded-xl hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg">
              Live Chat Now
            </button>
            <button className="px-8 py-4 bg-white/20 backdrop-blur-sm text-white font-bold rounded-xl hover:bg-white/30 transition-all transform hover:scale-105 border-2 border-white">
              Call Us: +1 (555) 123-4567
            </button>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

export default Contact;