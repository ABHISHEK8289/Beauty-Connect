import React, { useState, useEffect, useRef } from 'react';
import { Star, Heart, ShoppingCart, Filter, Search, Grid, List, X, Check, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { getAllProductsAPI } from '../../services/allAPI';
import { useCart } from '../../context/Cartcontext';
import serverURL from '../../services/serverURL';

/* ═══════════════════════════════════════════════════════════════════
   ANIMATION UTILITIES
═══════════════════════════════════════════════════════════════════ */

/** 3-D mouse-tilt on any card */
function useTilt(strength = 14) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      const x = (e.clientX - left) / width - 0.5;
      const y = (e.clientY - top) / height - 0.5;
      el.style.transform = `perspective(700px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) scale3d(1.03,1.03,1.03)`;
      el.style.boxShadow = `${-x * 18}px ${y * 18}px 48px rgba(236,72,153,0.18)`;
    };
    const onLeave = () => {
      el.style.transform = 'perspective(700px) rotateY(0) rotateX(0) scale3d(1,1,1)';
      el.style.boxShadow = '';
    };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => { el.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeave); };
  }, [strength]);
  return ref;
}

/** Scroll-reveal wrapper */
function Reveal({ children, delay = 0, direction = 'up' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { threshold: 0.12 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const t = { up: 'translateY(36px)', down: 'translateY(-36px)', left: 'translateX(-36px)', right: 'translateX(36px)' };
  return (
    <div ref={ref} style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : t[direction], transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms` }}>
      {children}
    </div>
  );
}

/** Card with 3-D tilt */
function TiltCard({ children, className = '', style = {}, strength = 14 }) {
  const ref = useTilt(strength);
  return (
    <div ref={ref} className={className} style={{ transition: 'transform 0.18s ease, box-shadow 0.18s ease', willChange: 'transform', ...style }}>
      {children}
    </div>
  );
}

/** Floating ambient orbs */
function FloatingOrbs({ colors }) {
  const orbs = colors || [
    { w: 280, h: 280, top: '-8%', left: '-4%', bg: 'rgba(244,114,182,0.22)', dur: '9s', delay: '0s' },
    { w: 180, h: 180, top: '55%', right: '-3%', bg: 'rgba(167,139,250,0.18)', dur: '11s', delay: '-3s' },
    { w: 130, h: 130, top: '25%', left: '72%', bg: 'rgba(251,207,232,0.28)', dur: '7s', delay: '-1.5s' },
  ];
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }} aria-hidden>
      {orbs.map((o, i) => (
        <div key={i} style={{ position: 'absolute', width: o.w, height: o.h, top: o.top, left: o.left, right: o.right,
          background: o.bg, borderRadius: '50%', filter: 'blur(48px)',
          animation: `beautyOrbFloat ${o.dur} ease-in-out ${o.delay} infinite` }} />
      ))}
    </div>
  );
}

/** Add-to-cart burst particles */
function CartBurst({ active }) {
  if (!active) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 20, overflow: 'hidden' }} aria-hidden>
      {[...Array(10)].map((_, i) => {
        const angle = (i / 10) * 360;
        const dist = 40 + Math.random() * 30;
        const dx = Math.cos((angle * Math.PI) / 180) * dist;
        const dy = Math.sin((angle * Math.PI) / 180) * dist;
        const colors = ['#ec4899','#a855f7','#f59e0b','#10b981','#3b82f6'];
        return (
          <div key={i} style={{
            position: 'absolute', top: '50%', left: '50%',
            width: 8, height: 8, borderRadius: '50%',
            background: colors[i % colors.length],
            animation: `burstParticle 0.6s ease-out forwards`,
            '--dx': `${dx}px`, '--dy': `${dy}px`,
          }} />
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════ */
function BeautyPro() {
  const { addToCart, getCartQuantity, getTotalItems } = useCart();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('popular');
  const [priceRange, setPriceRange] = useState([]);
  const [ratingFilter, setRatingFilter] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [addedToCart, setAddedToCart] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [burstProduct, setBurstProduct] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true); setError(null);
      const response = await getAllProductsAPI();
      if (response?.data?.success) setProducts(response.data.products);
      else setError('Failed to load products');
    } catch { setError('Failed to load products. Please try again later.'); }
    finally { setLoading(false); }
  };

  const categories = [
    { id: 'all', name: 'All Products', icon: '✨', count: products.length },
    { id: 'Skincare', name: 'Skincare', icon: '🧴', count: products.filter(p => p.category === 'Skincare').length },
    { id: 'Makeup', name: 'Makeup', icon: '💄', count: products.filter(p => p.category === 'Makeup').length },
    { id: 'Haircare', name: 'Hair Care', icon: '💇‍♀️', count: products.filter(p => p.category === 'Haircare').length },
    { id: 'Fragrance', name: 'Fragrance', icon: '🌸', count: products.filter(p => p.category === 'Fragrance').length },
    { id: 'Body Care', name: 'Body Care', icon: '🛁', count: products.filter(p => p.category === 'Body Care').length },
    { id: 'Nail Care', name: 'Nail Care', icon: '💅', count: products.filter(p => p.category === 'Nail Care').length },
    { id: "Men's Grooming", name: "Men's Grooming", icon: '🪒', count: products.filter(p => p.category === "Men's Grooming").length },
    { id: 'Wellness', name: 'Wellness', icon: '🧘‍♀️', count: products.filter(p => p.category === 'Wellness').length },
  ];

  const handleAddToCart = (product) => {
    addToCart(product);
    setAddedToCart(product._id);
    setBurstProduct(product._id);
    setTimeout(() => setAddedToCart(null), 2000);
    setTimeout(() => setBurstProduct(null), 700);
  };

  const toggleFavorite = (id) => setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  const handlePriceChange = (r) => setPriceRange(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]);
  const handleRatingChange = (r) => setRatingFilter(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]);
  const clearAllFilters = () => { setSelectedCategory('all'); setPriceRange([]); setRatingFilter([]); setSearchQuery(''); };

  const getPriceRangeValue = (range) => {
    switch (range) {
      case 'Under $25': return { min: 0, max: 25 };
      case '$25 - $50': return { min: 25, max: 50 };
      case '$50 - $100': return { min: 50, max: 100 };
      case 'Over $100': return { min: 100, max: Infinity };
      default: return { min: 0, max: Infinity };
    }
  };

  const filteredProducts = products
    .filter(p => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (searchQuery && !([p.name, p.brand, p.description].some(f => f?.toLowerCase().includes(searchQuery.toLowerCase())))) return false;
      if (priceRange.length > 0 && !priceRange.some(r => { const { min, max } = getPriceRangeValue(r); return p.price >= min && p.price <= max; })) return false;
      if (ratingFilter.length > 0 && !ratingFilter.some(r => p.rating >= r)) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low': return a.price - b.price;
        case 'price-high': return b.price - a.price;
        case 'rating': return (b.rating || 0) - (a.rating || 0);
        case 'newest': return new Date(b.createdAt) - new Date(a.createdAt);
        default: return (b.rating || 0) - (a.rating || 0);
      }
    });

  const totalItems = getTotalItems();

  /* ── product card ────────────────────────────────────────────── */
  const renderProductCard = (product, idx) => {
    const qty = getCartQuantity(product._id);
    const isFav = favorites.includes(product._id);
    const isAdded = addedToCart === product._id;
    const isBurst = burstProduct === product._id;

    if (viewMode === 'list') {
      return (
        <Reveal key={product._id} delay={idx * 60} direction="left">
          <TiltCard strength={6} style={{ background: 'white', borderRadius: 20, overflow: 'hidden', display: 'flex', marginBottom: 0 }}>
            <div style={{ position: 'relative', width: 200, flexShrink: 0 }}>
              <img src={`${serverURL}/uploads/products/${product.image}`} alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
                onMouseLeave={e => e.currentTarget.style.transform = ''} />
              {product.discountPrice && <span style={badgeStyle('#ef4444')}>Sale</span>}
              {!product.stock && <span style={badgeStyle('#4b5563')}>Out of Stock</span>}
              {qty > 0 && <span style={{ ...badgeStyle('linear-gradient(90deg,#ec4899,#a855f7)'), top: 'auto', bottom: 12 }}>{qty}</span>}
              <CartBurst active={isBurst} />
            </div>
            <div style={{ padding: '20px 24px', flex: 1 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#ec4899', textTransform: 'uppercase', letterSpacing: 1 }}>{product.brand}</span>
              <h3 style={{ fontWeight: 700, fontSize: 17, color: '#1f2937', margin: '4px 0 8px' }}>{product.name}</h3>
              <StarRow rating={product.rating} reviews={product.reviews} />
              <p style={{ fontSize: 13, color: '#6b7280', margin: '8px 0 12px', lineHeight: 1.6 }}>{product.description}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <span style={{ fontSize: 22, fontWeight: 800, color: '#1f2937' }}>${product.price?.toFixed(2)}</span>
                {product.discountPrice && <span style={{ fontSize: 16, color: '#9ca3af', textDecoration: 'line-through' }}>${product.discountPrice?.toFixed(2)}</span>}
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <AddCartBtn product={product} isAdded={isAdded} handleAddToCart={handleAddToCart} />
                <FavBtn isFav={isFav} onClick={() => toggleFavorite(product._id)} />
              </div>
            </div>
          </TiltCard>
        </Reveal>
      );
    }

    return (
      <Reveal key={product._id} delay={idx * 55} direction="up">
        <TiltCard style={{ background: 'white', borderRadius: 24, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
          {/* Image */}
          <div style={{ position: 'relative', height: 280, overflow: 'hidden', background: 'linear-gradient(135deg,#fce7f3,#ede9fe)', flexShrink: 0 }}>
            <img src={`${serverURL}/uploads/products/${product.image}`} alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={e => e.currentTarget.style.transform = ''} />

            {/* Badges */}
            {product.discountPrice && <span style={badgeStyle('#ef4444')}>Sale</span>}
            {!product.stock && <span style={badgeStyle('#4b5563')}>Out of Stock</span>}
            {qty > 0 && (
              <span style={{ position: 'absolute', top: 12, left: 12, width: 28, height: 28, borderRadius: '50%',
                background: 'linear-gradient(135deg,#ec4899,#a855f7)', color: 'white',
                fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(236,72,153,0.4)', animation: 'beautyBadgePop 0.3s ease' }}>
                {qty}
              </span>
            )}

            {/* Burst particles */}
            <CartBurst active={isBurst} />

            {/* Favorite button */}
            <button onClick={() => toggleFavorite(product._id)}
              style={{ position: 'absolute', top: 12, right: 12, width: 40, height: 40, borderRadius: '50%',
                background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)', border: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                boxShadow: isFav ? '0 0 0 3px rgba(239,68,68,0.3)' : '0 2px 12px rgba(0,0,0,0.12)',
                animation: isFav ? 'beautyHeartPop 0.35s ease' : 'none' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'}
              onMouseLeave={e => e.currentTarget.style.transform = ''}>
              <Heart style={{ width: 18, height: 18, fill: isFav ? '#ef4444' : 'none', color: isFav ? '#ef4444' : '#6b7280' }} />
            </button>

            {/* Slide-up Add to Cart */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0,
              transform: 'translateY(100%)', transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)' }}
              className="beauty-cart-reveal">
              <AddCartBtn product={product} isAdded={isAdded} handleAddToCart={handleAddToCart} fullWidth />
            </div>
          </div>

          {/* Info */}
          <div style={{ padding: '16px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#ec4899', textTransform: 'uppercase', letterSpacing: 1 }}>{product.brand}</span>
            <h3 style={{ fontWeight: 700, fontSize: 16, color: '#1f2937', margin: '4px 0 8px', lineHeight: 1.4,
              display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {product.name}
            </h3>
            <StarRow rating={product.rating} reviews={product.reviews} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '10px 0 8px' }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: '#1f2937' }}>${product.price?.toFixed(2)}</span>
              {product.discountPrice && <span style={{ fontSize: 15, color: '#9ca3af', textDecoration: 'line-through' }}>${product.discountPrice?.toFixed(2)}</span>}
            </div>
            {product.volume && <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 8 }}>Size: {product.volume}</div>}
            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              {product.stock > 0
                ? <span style={{ fontSize: 12, color: '#16a34a', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}><Check style={{ width: 13, height: 13 }} />In Stock ({product.stock})</span>
                : <span style={{ fontSize: 12, color: '#dc2626', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}><X style={{ width: 13, height: 13 }} />Out of Stock</span>}
              {qty > 0 && <span style={{ fontSize: 12, fontWeight: 600, padding: '3px 10px', background: '#fce7f3', color: '#ec4899', borderRadius: 9999 }}>{qty} in cart</span>}
            </div>
          </div>
        </TiltCard>
      </Reveal>
    );
  };

  /* ── sidebar filters ─────────────────────────────────────────── */
  const Sidebar = () => (
    <div style={{ background: 'white', borderRadius: 24, padding: '28px 24px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
      border: '1px solid rgba(236,72,153,0.07)', position: 'sticky', top: 96 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
        <Filter style={{ width: 18, height: 18, color: '#ec4899' }} />
        <h3 style={{ fontWeight: 800, fontSize: 17, color: '#1f2937' }}>Filters</h3>
      </div>

      {/* Categories */}
      <div style={{ marginBottom: 24 }}>
        <h4 style={{ fontWeight: 700, fontSize: 12, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Categories</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {categories.map(cat => (
            <button key={cat.id} onClick={() => setSelectedCategory(cat.id)}
              style={{ textAlign: 'left', padding: '9px 14px', borderRadius: 12, border: 'none', cursor: 'pointer',
                background: selectedCategory === cat.id ? 'linear-gradient(90deg,#ec4899,#a855f7)' : 'transparent',
                color: selectedCategory === cat.id ? 'white' : '#374151',
                fontWeight: selectedCategory === cat.id ? 700 : 500, fontSize: 14,
                transition: 'all 0.2s', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                transform: selectedCategory === cat.id ? 'scale(1.02)' : '' }}
              onMouseEnter={e => { if (selectedCategory !== cat.id) e.currentTarget.style.background = '#fce7f3'; }}
              onMouseLeave={e => { if (selectedCategory !== cat.id) e.currentTarget.style.background = 'transparent'; }}>
              <span>{cat.icon} {cat.name}</span>
              <span style={{ fontSize: 12, opacity: 0.7, fontWeight: 500 }}>({cat.count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div style={{ marginBottom: 24 }}>
        <h4 style={{ fontWeight: 700, fontSize: 12, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Price Range</h4>
        {['Under $25', '$25 - $50', '$50 - $100', 'Over $100'].map(range => (
          <label key={range} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: 8, fontSize: 14, color: '#374151' }}>
            <div onClick={() => handlePriceChange(range)}
              style={{ width: 18, height: 18, borderRadius: 5, border: `2px solid ${priceRange.includes(range) ? '#ec4899' : '#d1d5db'}`,
                background: priceRange.includes(range) ? '#ec4899' : 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                transition: 'all 0.2s', flexShrink: 0 }}>
              {priceRange.includes(range) && <Check style={{ width: 11, height: 11, color: 'white' }} />}
            </div>
            {range}
          </label>
        ))}
      </div>

      {/* Rating */}
      <div style={{ marginBottom: 24 }}>
        <h4 style={{ fontWeight: 700, fontSize: 12, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Rating</h4>
        {[5, 4, 3, 2].map(rating => (
          <label key={rating} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: 8 }}>
            <div onClick={() => handleRatingChange(rating)}
              style={{ width: 18, height: 18, borderRadius: 5, border: `2px solid ${ratingFilter.includes(rating) ? '#ec4899' : '#d1d5db'}`,
                background: ratingFilter.includes(rating) ? '#ec4899' : 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                transition: 'all 0.2s', flexShrink: 0 }}>
              {ratingFilter.includes(rating) && <Check style={{ width: 11, height: 11, color: 'white' }} />}
            </div>
            <div style={{ display: 'flex', gap: 2 }}>
              {[...Array(rating)].map((_, i) => <Star key={i} style={{ width: 13, height: 13, fill: '#facc15', color: '#facc15' }} />)}
              <span style={{ fontSize: 13, color: '#6b7280', marginLeft: 4 }}>& Up</span>
            </div>
          </label>
        ))}
      </div>

      <button onClick={clearAllFilters}
        style={{ width: '100%', padding: '10px 0', borderRadius: 12, border: '2px solid #f3f4f6',
          background: 'white', color: '#6b7280', fontWeight: 600, fontSize: 14, cursor: 'pointer',
          transition: 'all 0.2s' }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = '#ec4899'; e.currentTarget.style.color = '#ec4899'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = '#f3f4f6'; e.currentTarget.style.color = '#6b7280'; }}>
        Clear All Filters
      </button>
    </div>
  );

  return (
    <>
      {/* ── Global keyframes ── */}
      <style>{`
        @keyframes beautyOrbFloat {
          0%,100%{transform:translateY(0) translateX(0);}
          33%{transform:translateY(-28px) translateX(14px);}
          66%{transform:translateY(14px) translateX(-18px);}
        }
        @keyframes beautyHeroFloat {
          0%,100%{transform:translateY(0);}
          50%{transform:translateY(-14px);}
        }
        @keyframes beautyHeartPop {
          0%{transform:scale(1);}50%{transform:scale(1.5);}100%{transform:scale(1);}
        }
        @keyframes beautyBadgePop {
          0%{transform:scale(0);}70%{transform:scale(1.2);}100%{transform:scale(1);}
        }
        @keyframes burstParticle {
          0%{transform:translate(-50%,-50%) translate(0,0);opacity:1;}
          100%{transform:translate(-50%,-50%) translate(var(--dx),var(--dy));opacity:0;}
        }
        @keyframes beautySpinY {
          from{transform:perspective(400px) rotateY(0);}
          to{transform:perspective(400px) rotateY(360deg);}
        }
        @keyframes beautyPulse {
          0%,100%{opacity:1;}50%{opacity:0.6;}
        }
        @keyframes beautySlideIn {
          from{opacity:0;transform:translateY(20px);}
          to{opacity:1;transform:translateY(0);}
        }
        @keyframes beautyShimmer {
          0%{background-position:-400px 0;}
          100%{background-position:400px 0;}
        }
        @keyframes beautyCartBounce {
          0%,100%{transform:scale(1);}
          30%{transform:scale(1.3);}
          60%{transform:scale(0.9);}
        }
        .beauty-cart-reveal { transition: transform 0.32s cubic-bezier(0.34,1.56,0.64,1) !important; }
        .beauty-product-card:hover .beauty-cart-reveal { transform: translateY(0) !important; }
        .beauty-product-card { position: relative; }
        .beauty-shimmer {
          background: linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%);
          background-size: 400px 100%;
          animation: beautyShimmer 1.4s infinite;
        }
      `}</style>

      <Header cartCount={totalItems} />
      <div className="mt-20 min-h-screen" style={{ background: 'linear-gradient(160deg,#fff5f9 0%,#faf5ff 50%,#f0fdf4 100%)' }}>

        {/* ── Hero Banner ──────────────────────────────────────────── */}
        <div style={{ background: 'linear-gradient(135deg,#ec4899 0%,#a855f7 60%,#6366f1 100%)',
          color: 'white', padding: '72px 0', position: 'relative', overflow: 'hidden' }}>
          <FloatingOrbs />

          {/* Animated ring behind heading */}
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
            width: 500, height: 500, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.08)',
            animation: 'beautyOrbFloat 8s ease-in-out infinite', pointerEvents: 'none' }} />

          <div className="container mx-auto px-4" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 52, marginBottom: 12, animation: 'beautyHeroFloat 4s ease-in-out infinite', display: 'inline-block' }}>
              <Sparkles style={{ width: 52, height: 52, color: 'rgba(255,255,255,0.9)' }} />
            </div>
            <h1 style={{ fontSize: 'clamp(2rem,6vw,3.5rem)', fontWeight: 900, marginBottom: 14,
              textShadow: '0 4px 24px rgba(0,0,0,0.15)', letterSpacing: '-1px' }}>
              Beauty Products
            </h1>
            <p style={{ fontSize: 18, opacity: 0.9, maxWidth: 500, margin: '0 auto 28px' }}>
              Discover premium beauty essentials for your perfect look
            </p>
            {/* animated pill badges */}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              {['✨ Free Shipping $50+', '🎁 20% Off First Order', '⭐ Premium Quality'].map((t, i) => (
                <span key={i} style={{ padding: '8px 20px', background: 'rgba(255,255,255,0.15)',
                  backdropFilter: 'blur(10px)', borderRadius: 9999, fontSize: 13, fontWeight: 600,
                  border: '1px solid rgba(255,255,255,0.25)',
                  animation: `beautySlideIn 0.6s ease ${i * 0.15}s both` }}>{t}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {/* Error */}
          {error && (
            <div style={{ background: '#fef2f2', border: '2px solid #fecaca', borderRadius: 16, padding: 24, marginBottom: 24, textAlign: 'center' }}>
              <p style={{ color: '#b91c1c', fontWeight: 600, marginBottom: 12 }}>{error}</p>
              <button onClick={fetchProducts}
                style={{ padding: '8px 24px', background: '#ef4444', color: 'white', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                Retry
              </button>
            </div>
          )}

          {/* Loading skeleton */}
          {loading && (
            <div style={{ padding: '48px 0', textAlign: 'center' }}>
              <div style={{ position: 'relative', width: 72, height: 72, margin: '0 auto 24px' }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '4px solid #fce7f3' }} />
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '4px solid transparent',
                  borderTop: '4px solid #ec4899', animation: 'beautySpinY 0.8s linear infinite' }} />
                <div style={{ position: 'absolute', inset: 8, borderRadius: '50%', border: '3px solid transparent',
                  borderTop: '3px solid #a855f7', animation: 'beautySpinY 1.2s linear reverse infinite' }} />
              </div>
              <p style={{ color: '#6b7280', fontWeight: 600, fontSize: 17 }}>Loading products...</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 20, marginTop: 36 }}>
                {[...Array(6)].map((_, i) => (
                  <div key={i} style={{ borderRadius: 20, overflow: 'hidden', background: 'white' }}>
                    <div className="beauty-shimmer" style={{ height: 220 }} />
                    <div style={{ padding: 16 }}>
                      <div className="beauty-shimmer" style={{ height: 12, borderRadius: 6, marginBottom: 8 }} />
                      <div className="beauty-shimmer" style={{ height: 10, borderRadius: 6, width: '70%' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && !error && (
            <>
              {/* ── Search + Sort bar ── */}
              <Reveal>
                <div style={{ background: 'white', borderRadius: 20, padding: '16px 20px', marginBottom: 28,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.06)', border: '1px solid rgba(236,72,153,0.07)' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                    {/* Search */}
                    <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                      <Search style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', width: 18, height: 18, color: '#9ca3af' }} />
                      <input type="text" placeholder="Search products, brands..." value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        style={{ width: '100%', paddingLeft: 42, paddingRight: searchQuery ? 40 : 16, paddingTop: 11, paddingBottom: 11,
                          border: '2px solid #f3f4f6', borderRadius: 12, fontSize: 14, outline: 'none',
                          transition: 'border-color 0.2s', boxSizing: 'border-box' }}
                        onFocus={e => e.currentTarget.style.borderColor = '#ec4899'}
                        onBlur={e => e.currentTarget.style.borderColor = '#f3f4f6'} />
                      {searchQuery && (
                        <button onClick={() => setSearchQuery('')}
                          style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                          <X style={{ width: 16, height: 16 }} />
                        </button>
                      )}
                    </div>
                    {/* Sort */}
                    <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                      style={{ padding: '11px 16px', border: '2px solid #f3f4f6', borderRadius: 12, fontSize: 14,
                        outline: 'none', cursor: 'pointer', background: 'white', color: '#374151', fontWeight: 500 }}
                      onFocus={e => e.currentTarget.style.borderColor = '#ec4899'}
                      onBlur={e => e.currentTarget.style.borderColor = '#f3f4f6'}>
                      <option value="popular">Most Popular</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="rating">Highest Rated</option>
                      <option value="newest">Newest First</option>
                    </select>
                    {/* View toggle */}
                    <div style={{ display: 'flex', gap: 4, background: '#f9fafb', borderRadius: 10, padding: 4 }}>
                      {[['grid', <Grid style={{ width: 18, height: 18 }} />], ['list', <List style={{ width: 18, height: 18 }} />]].map(([mode, icon]) => (
                        <button key={mode} onClick={() => setViewMode(mode)}
                          style={{ padding: '8px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                            background: viewMode === mode ? 'white' : 'transparent',
                            color: viewMode === mode ? '#ec4899' : '#6b7280',
                            boxShadow: viewMode === mode ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                            transition: 'all 0.2s' }}>
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>

              <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
                {/* ── Sidebar ── */}
                <aside style={{ width: 256, flexShrink: 0 }} className="hidden lg:block">
                  <Reveal direction="left"><Sidebar /></Reveal>
                </aside>

                {/* ── Products main ── */}
                <main style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <p style={{ color: '#6b7280', fontSize: 14 }}>
                      Showing <strong style={{ color: '#1f2937' }}>{filteredProducts.length}</strong> products
                    </p>
                    {totalItems > 0 && (
                      <Link to="/productcart">
                        <button style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 22px',
                          background: 'linear-gradient(90deg,#ec4899,#a855f7)', color: 'white', fontWeight: 700,
                          borderRadius: 9999, border: 'none', cursor: 'pointer',
                          boxShadow: '0 6px 20px rgba(236,72,153,0.35)', transition: 'transform 0.2s, box-shadow 0.2s',
                          animation: 'beautyCartBounce 0.4s ease' }}
                          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.06) translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(236,72,153,0.45)'; }}
                          onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 6px 20px rgba(236,72,153,0.35)'; }}>
                          <ShoppingCart style={{ width: 18, height: 18 }} />
                          View Cart
                          <span style={{ background: 'white', color: '#ec4899', fontSize: 11, fontWeight: 800,
                            padding: '2px 8px', borderRadius: 9999, marginLeft: 2 }}>{totalItems}</span>
                        </button>
                      </Link>
                    )}
                  </div>

                  {/* Product grid / list */}
                  <div className={`beauty-product-card ${viewMode === 'grid' ? 'beauty-grid' : 'beauty-list'}`}
                    style={viewMode === 'grid'
                      ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 24 }
                      : { display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {filteredProducts.map((p, i) => renderProductCard(p, i))}
                  </div>

                  {/* Empty state */}
                  {filteredProducts.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '64px 0' }}>
                      <div style={{ fontSize: 64, marginBottom: 16, animation: 'beautyHeroFloat 3s ease-in-out infinite' }}>🔍</div>
                      <h3 style={{ fontSize: 22, fontWeight: 800, color: '#1f2937', marginBottom: 8 }}>No products found</h3>
                      <p style={{ color: '#6b7280', marginBottom: 24 }}>Try adjusting your filters or search terms</p>
                      <button onClick={clearAllFilters}
                        style={{ padding: '12px 28px', background: 'linear-gradient(90deg,#ec4899,#a855f7)', color: 'white',
                          fontWeight: 700, borderRadius: 12, border: 'none', cursor: 'pointer',
                          boxShadow: '0 6px 20px rgba(236,72,153,0.3)' }}>
                        Clear Filters
                      </button>
                    </div>
                  )}

                  {/* Pagination */}
                  {filteredProducts.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 48 }}>
                      {[1, 2, 3, 4, 5].map(page => (
                        <button key={page}
                          style={{ width: 40, height: 40, borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700,
                            background: page === 1 ? 'linear-gradient(90deg,#ec4899,#a855f7)' : 'white',
                            color: page === 1 ? 'white' : '#374151',
                            boxShadow: page === 1 ? '0 4px 12px rgba(236,72,153,0.35)' : '0 2px 8px rgba(0,0,0,0.06)',
                            transition: 'all 0.2s' }}
                          onMouseEnter={e => { if (page !== 1) { e.currentTarget.style.background = '#fce7f3'; e.currentTarget.style.color = '#ec4899'; }}}
                          onMouseLeave={e => { if (page !== 1) { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#374151'; }}}>
                          {page}
                        </button>
                      ))}
                    </div>
                  )}
                </main>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

/* ─── Sub-components ──────────────────────────────────────────────── */
function StarRow({ rating, reviews }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ display: 'flex' }}>
        {[...Array(5)].map((_, i) => (
          <Star key={i} style={{ width: 13, height: 13, fill: i < Math.floor(rating || 0) ? '#facc15' : 'none', color: i < Math.floor(rating || 0) ? '#facc15' : '#d1d5db' }} />
        ))}
      </div>
      <span style={{ fontSize: 12, color: '#9ca3af' }}>{rating ? rating.toFixed(1) : '0.0'} ({reviews || 0})</span>
    </div>
  );
}

function AddCartBtn({ product, isAdded, handleAddToCart, fullWidth }) {
  return (
    <button onClick={() => handleAddToCart(product)} disabled={!product.stock || isAdded}
      style={{ width: fullWidth ? '100%' : 'auto', padding: fullWidth ? '13px 0' : '10px 20px',
        background: isAdded ? 'linear-gradient(90deg,#10b981,#059669)' : 'linear-gradient(90deg,#ec4899,#a855f7)',
        color: 'white', fontWeight: 700, border: 'none', cursor: product.stock && !isAdded ? 'pointer' : 'not-allowed',
        opacity: !product.stock ? 0.5 : 1, borderRadius: fullWidth ? 0 : 12,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 14,
        transition: 'all 0.3s', transform: isAdded ? 'scale(1.02)' : '' }}>
      {isAdded ? <><Check style={{ width: 16, height: 16 }} /> Added!</> : <><ShoppingCart style={{ width: 16, height: 16 }} /> Add to Cart</>}
    </button>
  );
}

function FavBtn({ isFav, onClick }) {
  return (
    <button onClick={onClick}
      style={{ width: 42, height: 42, borderRadius: 12, border: `2px solid ${isFav ? '#fecdd3' : '#f3f4f6'}`,
        background: isFav ? '#fff1f2' : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', flexShrink: 0, transition: 'all 0.2s' }}>
      <Heart style={{ width: 18, height: 18, fill: isFav ? '#ef4444' : 'none', color: isFav ? '#ef4444' : '#9ca3af' }} />
    </button>
  );
}

function badgeStyle(bg) {
  return { position: 'absolute', top: 12, left: 12, background: bg, color: 'white',
    padding: '4px 12px', borderRadius: 9999, fontSize: 11, fontWeight: 700,
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)' };
}

export default BeautyPro;
