import React, { useState } from 'react';
import {
  Trash2, Plus, Minus, ShoppingBag, ArrowLeft, Tag,
  Sparkles, Gift, CreditCard, Shield, Heart, Star,
  CheckCircle, X, Lock, AlertCircle, LogIn
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { useCart } from '../../context/Cartcontext';
import serverURL from '../../services/serverURL';

// ─── Replace with your Stripe publishable key ───────────────────────────────
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');

// ============================================================
// ORDER SUCCESS MODAL
// ============================================================
function OrderSuccessModal({ isOpen, onClose, orderDetails }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500" />

        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          {/* Success Icon */}
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-green-100 rounded-full scale-150 animate-ping opacity-30" />
            <div className="relative w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
              <CheckCircle className="w-12 h-12 text-white" strokeWidth={2} />
            </div>
          </div>

          <h2 className="text-3xl font-bold text-gray-800 mb-2">Order Placed! 🎉</h2>
          <p className="text-gray-500 mb-6">
            Your beauty products are on their way. You'll receive a confirmation email shortly.
          </p>

          {/* Order Details Card */}
          <div className="w-full bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-5 mb-6 text-left space-y-3 border border-pink-100">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Order ID</span>
              <span className="font-bold text-gray-800">#{orderDetails?.orderId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Items</span>
              <span className="font-bold text-gray-800">{orderDetails?.itemCount} product(s)</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Amount Paid</span>
              <span className="font-bold text-pink-600 text-base">${orderDetails?.total}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Delivery</span>
              <span className="font-bold text-green-600">3–5 Business Days</span>
            </div>
          </div>

          {/* Animated emojis */}
          <div className="flex gap-3 text-2xl mb-6">
            {['💄', '✨', '🌸', '💅', '🛍️'].map((e, i) => (
              <span key={i} className="animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}>
                {e}
              </span>
            ))}
          </div>

          <Link
            to="/products"
            onClick={onClose}
            className="w-full py-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white font-bold rounded-full hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-5 h-5" />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// STRIPE CHECKOUT FORM (inside Elements)
// ============================================================
function StripeCheckoutForm({ total, onSuccess, onCancel }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [cardName, setCardName] = useState('');

  const CARD_STYLE = {
    style: {
      base: {
        fontSize: '16px',
        color: '#374151',
        fontFamily: '"Inter", sans-serif',
        '::placeholder': { color: '#9ca3af' },
      },
      invalid: { color: '#ef4444' },
    },
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setError(null);

    try {
      // 1️⃣ Create PaymentIntent on your backend
      const res = await fetch(`${serverURL}/api/create-payment-intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Math.round(total * 100) }),
      });
      const { clientSecret } = await res.json();

      // 2️⃣ Confirm card payment
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardNumberElement),
          billing_details: { name: cardName },
        },
      });

      if (stripeError) {
        setError(stripeError.message);
        setProcessing(false);
      } else if (paymentIntent.status === 'succeeded') {
        onSuccess(paymentIntent.id);
      }
    } catch {
      // ── Demo mode when backend not connected ──────────────────
      console.warn('Demo mode: simulating successful payment');
      setTimeout(() => {
        onSuccess('DEMO_' + Math.random().toString(36).substr(2, 9).toUpperCase());
      }, 1500);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Cardholder Name */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">Cardholder Name</label>
        <input
          type="text"
          value={cardName}
          onChange={(e) => setCardName(e.target.value)}
          placeholder="Jane Smith"
          required
          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-400 text-sm"
        />
      </div>

      {/* Card Number */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">Card Number</label>
        <div className="px-4 py-3 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-pink-400 bg-white">
          <CardNumberElement options={CARD_STYLE} />
        </div>
      </div>

      {/* Expiry + CVC */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Expiry</label>
          <div className="px-4 py-3 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-pink-400 bg-white">
            <CardExpiryElement options={CARD_STYLE} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">CVC</label>
          <div className="px-4 py-3 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-pink-400 bg-white">
            <CardCvcElement options={CARD_STYLE} />
          </div>
        </div>
      </div>

      {/* Test card hint */}
      <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-xl p-3">
        <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-blue-600">
          <strong>Test card:</strong> 4242 4242 4242 4242 · Any future date · Any 3-digit CVC
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-600">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Pay button */}
      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full py-4 bg-gradient-to-r from-pink-600 to-purple-600 text-white font-bold rounded-full hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
      >
        {processing ? (
          <>
            <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            Processing Payment...
          </>
        ) : (
          <>
            <Lock className="w-4 h-4" />
            Pay ${total} Securely
          </>
        )}
      </button>

      <button
        type="button"
        onClick={onCancel}
        className="w-full py-3 border-2 border-gray-200 text-gray-600 font-semibold rounded-full hover:bg-gray-50 transition-colors text-sm"
      >
        Cancel
      </button>

      <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-1">
        <Lock className="w-3 h-3" /> Secured by Stripe · 256-bit SSL encryption
      </p>
    </form>
  );
}

// ============================================================
// STRIPE PAYMENT MODAL
// ============================================================
function PaymentModal({ isOpen, onClose, total, onPaymentSuccess }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 z-10 overflow-hidden">
        {/* Top accent bar */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500" />

        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-gradient-to-r from-pink-600 to-purple-600 p-2.5 rounded-xl">
            <CreditCard className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-gray-800">Secure Payment</h3>
            <p className="text-sm text-gray-500">Complete your beauty order</p>
          </div>
        </div>

        {/* Amount */}
        <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-4 mb-6 flex justify-between items-center border border-pink-100">
          <span className="text-gray-600 font-medium">Total to pay</span>
          <span className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            ${total}
          </span>
        </div>

        {/* Stripe Form */}
        <Elements stripe={stripePromise}>
          <StripeCheckoutForm total={total} onSuccess={onPaymentSuccess} onCancel={onClose} />
        </Elements>
      </div>
    </div>
  );
}

// ============================================================
// MAIN CART COMPONENT
// ============================================================
function Cart() {
  const { cartItems, updateQuantity, removeFromCart, clearCart, getTotalPrice } = useCart();

  const navigate = useNavigate();

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);

  // ─── Check if user is logged in ─────────────────────────────
  const isLoggedIn = () => {
    const user = sessionStorage.getItem('user') || localStorage.getItem('user');
    return !!user;
  };

  const handleCheckout = () => {
    if (!isLoggedIn()) {
      setShowLoginPrompt(true); // show login prompt modal
    } else {
      setShowPaymentModal(true);
    }
  };

  const applyPromoCode = () => {
    const code = promoCode.toUpperCase();
    const valid = {
      'BEAUTY20': { code: 'BEAUTY20', discount: 0.2 },
      'GLOW15':   { code: 'GLOW15',   discount: 0.15 },
    };
    if (valid[code]) setAppliedPromo(valid[code]);
    else alert('Invalid promo code. Try BEAUTY20 or GLOW15');
  };

  const toggleFavorite = (id) =>
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);

  // Price calculations
  const subtotal = getTotalPrice();
  const discount = appliedPromo ? subtotal * appliedPromo.discount : 0;
  const tax      = (subtotal - discount) * 0.08;
  const shipping = cartItems.length === 0 ? 0 : subtotal > 75 ? 0 : 5.99;
  const total    = (subtotal - discount + tax + shipping).toFixed(2);
  const savings  = cartItems.reduce((sum, item) =>
    item.discountPrice ? sum + (item.discountPrice - item.price) * item.quantity : sum, 0
  ) + discount;

  // Payment success → show order modal, clear cart
  const handlePaymentSuccess = (paymentIntentId) => {
    const orderId = paymentIntentId.slice(-8).toUpperCase();

    // Save order to localStorage so UserProfile can display it
    const newOrder = {
      id: orderId,
      date: new Date().toISOString(),
      items: cartItems.map(item => ({
        name: item.name,
        brand: item.brand || '',
        category: item.category || '',
        price: item.price,
        quantity: item.quantity,
        image: item.image
          ? (item.image.startsWith('http') ? item.image : `${serverURL}/uploads/products/${item.image}`)
          : null,
      })),
      total: parseFloat(total),
      status: 'processing',
    };
    try {
      const existing = JSON.parse(localStorage.getItem('beautyOrders') || '[]');
      localStorage.setItem('beautyOrders', JSON.stringify([newOrder, ...existing]));
    } catch (e) {
      console.error('Failed to save order', e);
    }

    setOrderDetails({
      orderId,
      itemCount: cartItems.reduce((t, i) => t + i.quantity, 0),
      total,
    });
    setShowPaymentModal(false);
    setShowSuccessModal(true);
    clearCart();
  };

    const handleOrderClose = () => {
    setShowSuccessModal(false);
    setOrderDetails(null);
    setAppliedPromo(null);
    setPromoCode('');
  };

  // Empty cart screen
  if (cartItems.length === 0 && !showSuccessModal) {
    return (
      <>
        <OrderSuccessModal isOpen={showSuccessModal} onClose={handleOrderClose} orderDetails={orderDetails} />
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center px-4">
          <div className="text-center">
            <div className="relative inline-block mb-8">
              <div className="absolute inset-0 bg-gradient-to-r from-pink-400 to-purple-400 blur-3xl opacity-20 animate-pulse" />
              <ShoppingBag className="w-32 h-32 mx-auto text-pink-200 relative" strokeWidth={1} />
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Your Beauty Bag is Empty
            </h2>
            <p className="text-gray-600 mb-8 text-lg">Discover luxurious products to enhance your natural beauty</p>
            <Link to="/products" className="px-8 py-4 bg-gradient-to-r from-pink-600 to-purple-600 text-white font-semibold rounded-full hover:shadow-2xl hover:scale-105 transition-all duration-300 inline-flex items-center gap-2">
              <ArrowLeft className="w-5 h-5" /> Explore Products
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* ── Modals ── */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        total={total}
        onPaymentSuccess={handlePaymentSuccess}
      />
      <OrderSuccessModal
        isOpen={showSuccessModal}
        onClose={handleOrderClose}
        orderDetails={orderDetails}
      />

      {/* ── Login Required Modal ── */}
      {showLoginPrompt && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowLoginPrompt(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 z-10 overflow-hidden text-center">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500" />
            <button onClick={() => setShowLoginPrompt(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>

            {/* Icon */}
            <div className="w-20 h-20 bg-gradient-to-br from-pink-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <LogIn className="w-9 h-9 text-pink-600" />
            </div>

            <h3 className="text-2xl font-bold text-gray-800 mb-2">Login Required</h3>
            <p className="text-gray-500 mb-6 text-sm">
              You need to be logged in to complete your purchase. Please login or create an account to continue.
            </p>

            {/* Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => { setShowLoginPrompt(false); navigate('/login'); }}
                className="w-full py-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white font-bold rounded-full hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <LogIn className="w-5 h-5" />
                Login to Your Account
              </button>
              <button
                onClick={() => { setShowLoginPrompt(false); navigate('/register'); }}
                className="w-full py-3 border-2 border-pink-200 text-pink-700 font-semibold rounded-full hover:bg-pink-50 transition-all"
              >
                Create New Account
              </button>
              <button
                onClick={() => setShowLoginPrompt(false)}
                className="w-full py-2 text-gray-400 text-sm hover:text-gray-600 transition-colors"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
        {/* Header */}
        <div className="bg-white border-b border-pink-100 sticky top-0 z-50 shadow-sm">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link to="/products" className="flex items-center gap-2 text-gray-600 hover:text-pink-600 transition-colors">
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Continue Shopping</span>
            </Link>
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-pink-600 to-purple-600 p-2 rounded-full">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                Beauty Bag
              </span>
            </div>
            <div className="text-sm">
              <span className="font-semibold text-pink-600">{cartItems.reduce((t, i) => t + i.quantity, 0)}</span>
              <span className="text-gray-600"> items</span>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-8">

            {/* ── Cart Items ── */}
            <div className="lg:col-span-2 space-y-4">
              {/* Free shipping progress */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Gift className="w-5 h-5 text-pink-600" />
                    <span className="font-semibold text-gray-800">
                      {subtotal >= 75
                        ? <span className="text-pink-600">🎉 You've earned FREE shipping!</span>
                        : `Add $${(75 - subtotal).toFixed(2)} more for FREE shipping`}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-pink-600">${subtotal.toFixed(2)} / $75</span>
                </div>
                <div className="w-full bg-pink-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-pink-500 to-purple-500 transition-all duration-500 rounded-full"
                    style={{ width: `${Math.min((subtotal / 75) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {savings > 0 && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-green-700">
                    <Sparkles className="w-5 h-5" />
                    <span className="font-semibold">You're saving ${savings.toFixed(2)} on this order! 🎊</span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">Your Items</h2>
                <button onClick={clearCart} className="text-sm text-pink-600 hover:text-pink-700 font-semibold">
                  Clear All
                </button>
              </div>

              {/* Items */}
              <div className="space-y-4">
                {cartItems.map((item) => {
                  const imgSrc = item.image?.startsWith('http')
                    ? item.image
                    : `${serverURL}/uploads/products/${item.image}`;
                  const itemId = item._id || item.id;

                  return (
                    <div key={itemId} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all border border-gray-100 group">
                      <div className="flex gap-6">
                        <div className="relative">
                          <div className="w-32 h-32 bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl overflow-hidden flex-shrink-0">
                            <img src={imgSrc} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                          </div>
                          {item.discountPrice && (
                            <div className="absolute -top-2 -right-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg">SALE</div>
                          )}
                          <button onClick={() => toggleFavorite(itemId)} className="absolute -bottom-2 -right-2 bg-white rounded-full p-2 shadow-lg hover:scale-110 transition-transform">
                            <Heart className={`w-4 h-4 ${favorites.includes(itemId) ? 'fill-pink-500 text-pink-500' : 'text-gray-400'}`} />
                          </button>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="text-xs font-semibold text-pink-600 uppercase mb-1">{item.brand}</p>
                              <h3 className="font-bold text-gray-800 text-lg mb-1">{item.name}</h3>
                              <span className="px-3 py-1 bg-pink-50 text-pink-600 rounded-full font-medium text-xs">{item.category}</span>
                              {item.rating > 0 && (
                                <div className="flex items-center gap-1 mt-2">
                                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                  <span className="text-sm font-semibold text-gray-700">{item.rating?.toFixed(1)}</span>
                                </div>
                              )}
                            </div>
                            <button onClick={() => removeFromCart(itemId)} className="text-gray-400 hover:text-pink-500 p-2 hover:bg-pink-50 rounded-lg transition-colors">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between mt-4">
                            <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-1.5">
                              <button onClick={() => updateQuantity(itemId, item.quantity - 1)} className="w-8 h-8 rounded-lg bg-white hover:bg-gradient-to-r hover:from-pink-500 hover:to-purple-500 hover:text-white flex items-center justify-center transition-all shadow-sm">
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="font-bold text-gray-800 w-8 text-center">{item.quantity}</span>
                              <button onClick={() => updateQuantity(itemId, item.quantity + 1)} className="w-8 h-8 rounded-lg bg-white hover:bg-gradient-to-r hover:from-pink-500 hover:to-purple-500 hover:text-white flex items-center justify-center transition-all shadow-sm">
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                                ${(item.price * item.quantity).toFixed(2)}
                              </p>
                              <div className="flex items-center gap-2 justify-end">
                                {item.discountPrice && <span className="text-sm text-gray-400 line-through">${item.discountPrice.toFixed(2)}</span>}
                                <span className="text-sm text-gray-500">${item.price.toFixed(2)} each</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── Order Summary ── */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24 border border-pink-100">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-pink-600" /> Order Summary
                </h2>

                {/* Promo */}
                <div className="mb-6 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border border-pink-100">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-pink-600" /> Have a promo code?
                  </label>
                  <div className="flex gap-2 mt-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="BEAUTY20 or GLOW15"
                      className="flex-1 px-4 py-2.5 border border-pink-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400 text-sm"
                    />
                    <button onClick={applyPromoCode} className="px-4 py-2.5 bg-gradient-to-r from-pink-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all text-sm">
                      Apply
                    </button>
                  </div>
                  {appliedPromo && (
                    <div className="mt-3 text-sm text-green-600 font-semibold flex items-center gap-1 bg-green-50 px-3 py-2 rounded-lg">
                      ✓ {appliedPromo.code} applied • {appliedPromo.discount * 100}% off
                    </div>
                  )}
                </div>

                {/* Breakdown */}
                <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({cartItems.reduce((t, i) => t + i.quantity, 0)} items)</span>
                    <span className="font-semibold">${subtotal.toFixed(2)}</span>
                  </div>
                  {appliedPromo && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({appliedPromo.code})</span>
                      <span className="font-semibold">-${discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className="font-semibold">
                      {shipping === 0 ? <span className="text-green-600 font-bold">FREE 🎉</span> : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Tax (8%)</span>
                    <span className="font-semibold">${tax.toFixed(2)}</span>
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center mb-6 pb-6 border-b border-gray-200">
                  <span className="text-xl font-bold text-gray-800">Total</span>
                  <div className="text-right">
                    <div className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">${total}</div>
                    {savings > 0 && <div className="text-xs text-green-600 font-semibold mt-1">Save ${savings.toFixed(2)} 🎊</div>}
                  </div>
                </div>

                {/* ✅ PAY WITH STRIPE BUTTON */}
                <button
                  onClick={handleCheckout}
                  className="w-full py-4 bg-gradient-to-r from-pink-600 to-purple-600 text-white font-bold rounded-full hover:shadow-2xl hover:scale-105 transition-all duration-300 mb-3 flex items-center justify-center gap-2 text-lg"
                >
                  <Lock className="w-5 h-5" />
                  Pay with Stripe · ${total}
                </button>

                <Link to="/products" className="block w-full py-3 border-2 border-pink-200 text-pink-700 font-semibold rounded-full hover:bg-pink-50 transition-all text-center">
                  Continue Shopping
                </Link>

                {/* Trust badges */}
                <div className="space-y-3 pt-6 mt-6 border-t border-gray-200">
                  {[
                    { icon: <Shield className="w-5 h-5 text-green-600" />, bg: 'bg-green-50', text: 'Secure & encrypted checkout' },
                    { icon: <Gift className="w-5 h-5 text-pink-600" />,   bg: 'bg-pink-50',  text: 'Free returns within 30 days' },
                    { icon: <Sparkles className="w-5 h-5 text-purple-600" />, bg: 'bg-purple-50', text: '100% authentic products' },
                  ].map((b, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm text-gray-600">
                      <div className={`${b.bg} p-2 rounded-lg`}>{b.icon}</div>
                      <span>{b.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

export default Cart;
