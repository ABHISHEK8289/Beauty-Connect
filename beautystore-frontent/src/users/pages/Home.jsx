import React, { useState, useEffect, useRef } from 'react';
import { Star, ShoppingBag, Users, Award, TrendingUp, Sparkles, ArrowRight, MapPin, Clock as ClockIcon, ClipboardList } from 'lucide-react';
import Header from '../components/Header';
import { Link } from 'react-router-dom';
import { getApprovedBeauticiansAPI } from '../../services/allAPI';
import serverURL from '../../services/serverURL';

/* ─── 3-D tilt card hook ──────────────────────────────────────────── */
function useTilt(strength = 12) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      const x = (e.clientX - left) / width - 0.5;
      const y = (e.clientY - top) / height - 0.5;
      el.style.transform = `perspective(600px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) scale3d(1.04,1.04,1.04)`;
    };
    const onLeave = () => {
      el.style.transform = 'perspective(600px) rotateY(0deg) rotateX(0deg) scale3d(1,1,1)';
    };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => { el.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeave); };
  }, [strength]);
  return ref;
}

/* ─── Floating particle ───────────────────────────────────────────── */
function Particle({ style }) {
  return <div className="absolute rounded-full pointer-events-none" style={style} />;
}

/* ─── Animated counter ────────────────────────────────────────────── */
function AnimatedCounter({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const numeric = parseInt(target.replace(/\D/g, ''), 10);
      let start = 0;
      const step = Math.ceil(numeric / 50);
      const id = setInterval(() => {
        start = Math.min(start + step, numeric);
        setCount(start);
        if (start >= numeric) clearInterval(id);
      }, 30);
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ─── Scroll-reveal wrapper ───────────────────────────────────────── */
function Reveal({ children, delay = 0, direction = 'up' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.15 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const transforms = { up: 'translateY(40px)', down: 'translateY(-40px)', left: 'translateX(-40px)', right: 'translateX(40px)' };
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'none' : transforms[direction],
      transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
    }}>
      {children}
    </div>
  );
}

/* ─── 3-D tilt card component ─────────────────────────────────────── */
function TiltCard({ children, className = '', strength = 12 }) {
  const ref = useTilt(strength);
  return (
    <div ref={ref} className={className} style={{ transition: 'transform 0.15s ease', willChange: 'transform' }}>
      {children}
    </div>
  );
}

/* ─── Floating orb background ─────────────────────────────────────── */
function FloatingOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {[
        { w: 320, h: 320, top: '-10%', left: '-5%', bg: 'rgba(244,114,182,0.25)', dur: '8s', delay: '0s' },
        { w: 200, h: 200, top: '60%', right: '-3%', bg: 'rgba(167,139,250,0.2)', dur: '10s', delay: '-3s' },
        { w: 150, h: 150, top: '30%', left: '70%', bg: 'rgba(251,207,232,0.3)', dur: '6s', delay: '-1.5s' },
        { w: 100, h: 100, top: '70%', left: '20%', bg: 'rgba(196,181,253,0.25)', dur: '9s', delay: '-4s' },
      ].map((o, i) => (
        <div key={i} style={{
          position: 'absolute', width: o.w, height: o.h,
          top: o.top, left: o.left, right: o.right,
          background: o.bg, borderRadius: '50%',
          filter: 'blur(40px)',
          animation: `floatOrb ${o.dur} ease-in-out ${o.delay} infinite`,
        }} />
      ))}
    </div>
  );
}

/* ─── Hero floating sparkles ──────────────────────────────────────── */
function HeroSparkles() {
  const sparkles = Array.from({ length: 18 }, (_, i) => ({
    size: Math.random() * 8 + 4,
    top: `${Math.random() * 90}%`,
    left: `${Math.random() * 95}%`,
    delay: `${Math.random() * 4}s`,
    dur: `${3 + Math.random() * 3}s`,
    opacity: Math.random() * 0.6 + 0.2,
  }));
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
      {sparkles.map((s, i) => (
        <div key={i} style={{
          position: 'absolute', top: s.top, left: s.left,
          width: s.size, height: s.size,
          borderRadius: '50%',
          background: 'white',
          opacity: s.opacity,
          animation: `twinkle ${s.dur} ease-in-out ${s.delay} infinite`,
          boxShadow: `0 0 ${s.size * 2}px white`,
        }} />
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
function Home({ setCurrentPage }) {
  const isLoggedIn = !!sessionStorage.getItem('user') || !!localStorage.getItem('user');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [beauticians, setBeauticians] = useState([]);
  const [loading, setLoading] = useState(true);

  const heroSlides = [
    { title: 'Discover Your Natural Glow', subtitle: 'Premium beauty products for every skin type', bg: 'from-pink-400 via-rose-400 to-purple-500', cta: 'Shop Now' },
    { title: 'Expert Beauticians Near You', subtitle: 'Book professional services at your convenience', bg: 'from-purple-400 via-violet-500 to-indigo-500', cta: 'Find Beauticians' },
    { title: 'Beauty Redefined', subtitle: 'Shop exclusive collections and trending products', bg: 'from-rose-400 via-pink-400 to-fuchsia-500', cta: 'Explore' },
  ];

  const categories = [
    { name: 'Skincare', icon: '✨', count: '250+ Products' },
    { name: 'Makeup', icon: '💄', count: '500+ Products' },
    { name: 'Hair Care', icon: '💇‍♀️', count: '180+ Products' },
    { name: 'Fragrance', icon: '🌸', count: '120+ Products' },
    { name: 'Tools', icon: '🔧', count: '90+ Products' },
    { name: 'Wellness', icon: '🧘‍♀️', count: '75+ Products' },
  ];

  const featuredProducts = [
    { name: 'Glow Serum Pro', price: '$49.99', rating: 4.8, image: '🧴', tag: 'Bestseller' },
    { name: 'Velvet Lipstick Set', price: '$34.99', rating: 4.9, image: '💄', tag: 'New' },
    { name: 'Radiance Face Mask', price: '$29.99', rating: 4.7, image: '✨', tag: 'Hot' },
    { name: 'Luxury Hair Serum', price: '$39.99', rating: 4.6, image: '💆‍♀️', tag: 'Sale' },
  ];

  const stats = [
    { icon: <ShoppingBag className="w-8 h-8" />, value: '10000', suffix: '+', label: 'Products' },
    { icon: <Users className="w-8 h-8" />, value: String(beauticians.length || 50), suffix: '+', label: 'Beauticians' },
    { icon: <Award className="w-8 h-8" />, value: '50000', suffix: '+', label: 'Happy Customers' },
    { icon: <TrendingUp className="w-8 h-8" />, value: '4', suffix: '.9★', label: 'Average Rating' },
  ];

  const testimonials = [
    { name: 'Emma Wilson', review: 'Amazing products! My skin has never looked better.', rating: 5, image: '👩' },
    { name: 'Sarah Johnson', review: 'Found the perfect beautician through this platform!', rating: 5, image: '👱‍♀️' },
    { name: 'Lisa Chen', review: 'Fast shipping and excellent customer service.', rating: 5, image: '👩‍🦱' },
  ];

  useEffect(() => { fetchBeauticians(); }, []);

  const fetchBeauticians = async () => {
    try {
      setLoading(true);
      const response = await getApprovedBeauticiansAPI();
      if (response?.data?.success) setBeauticians(response.data.data.slice(0, 3));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const getProfileImage = (b) => {
    if (b.profilepic?.trim()) return `${serverURL}/uploads/${b.profilepic}`;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(b.fullName)}&size=400&background=ec4899&color=fff`;
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentSlide(p => (p + 1) % heroSlides.length), 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  /* tag colors */
  const tagColor = { Bestseller: 'bg-amber-500', New: 'bg-emerald-500', Hot: 'bg-red-500', Sale: 'bg-blue-500' };

  return (
    <>
      {/* ── Global keyframe styles ── */}
      <style>{`
        @keyframes floatOrb {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          33%       { transform: translateY(-30px) translateX(15px); }
          66%       { transform: translateY(15px) translateX(-20px); }
        }
        @keyframes twinkle {
          0%, 100% { transform: scale(1); opacity: 0.4; }
          50%       { transform: scale(1.8); opacity: 1; }
        }
        @keyframes heroFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50%       { transform: translateY(-18px) rotate(3deg); }
        }
        @keyframes spin3d {
          from { transform: perspective(400px) rotateY(0deg); }
          to   { transform: perspective(400px) rotateY(360deg); }
        }
        @keyframes marqueeScroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        @keyframes pulseRing {
          0%   { transform: scale(1);   opacity: 0.6; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes cardFloat {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-8px); }
        }
        .stat-card:hover .stat-icon { animation: spin3d 1.2s linear infinite; }
        .tilt-product:hover .product-emoji { animation: heroFloat 2s ease-in-out infinite; }
        .animate-marquee-custom { animation: marqueeScroll 22s linear infinite; }
      `}</style>

      <Header />
      <div className="mt-20">

        {/* ══ HERO SLIDER ══════════════════════════════════════════════ */}
        <div className="relative h-[600px] overflow-hidden">
          {heroSlides.map((slide, index) => (
            <div key={index} className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}>
              <div className={`h-full bg-gradient-to-br ${slide.bg} flex items-center justify-center relative`}>
                <FloatingOrbs />
                <HeroSparkles />

                {/* 3-D floating badge top-right */}
                <div style={{
                  position: 'absolute', top: 32, right: 32,
                  width: 90, height: 90, borderRadius: '50%',
                  background: 'rgba(255,255,255,0.15)',
                  backdropFilter: 'blur(12px)',
                  border: '2px solid rgba(255,255,255,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 32,
                  animation: 'heroFloat 4s ease-in-out infinite',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
                }}>💎</div>

                {/* Pulse rings behind hero text */}
                <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.15)', animation: 'pulseRing 3s ease-out infinite' }} />
                <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)', animation: 'pulseRing 3s ease-out 1s infinite' }} />

                <div className="text-center text-white px-4 z-10 relative" style={{ textShadow: '0 2px 20px rgba(0,0,0,0.2)' }}>
                  <h1 style={{ fontSize: 'clamp(2rem,6vw,3.5rem)', fontWeight: 800, letterSpacing: '-1px', marginBottom: 16,
                    animation: 'heroFloat 5s ease-in-out infinite' }}>
                    {slide.title}
                  </h1>
                  <p className="text-xl md:text-2xl mb-8 opacity-90">{slide.subtitle}</p>
                  <div className="flex gap-4 justify-center flex-wrap">
                    <Link to="/products">
                      <button onClick={() => setCurrentPage('products')}
                        style={{ padding: '12px 36px', background: 'white', color: '#ec4899', fontWeight: 700,
                          borderRadius: 9999, boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
                          transition: 'transform 0.2s, box-shadow 0.2s', border: 'none', cursor: 'pointer' }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.07) translateY(-2px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.25)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.2)'; }}
                      >Shop Now</button>
                    </Link>
                    <Link to="/beauticians">
                      <button onClick={() => setCurrentPage('beauticians')}
                        style={{ padding: '12px 36px', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
                          color: 'white', fontWeight: 700, borderRadius: 9999, border: '2px solid rgba(255,255,255,0.6)',
                          transition: 'all 0.2s', cursor: 'pointer' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#7c3aed'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'white'; }}
                      >Find Beauticians</button>
                    </Link>
                    {isLoggedIn && (
                      <Link to="/profile">
                        <button onClick={() => setCurrentPage('profile')}
                          style={{ padding: '12px 36px', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
                            color: 'white', fontWeight: 700, borderRadius: 9999, border: '2px solid rgba(255,255,255,0.4)',
                            display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s', cursor: 'pointer' }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#7c3aed'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'white'; }}
                        >
                          <ClipboardList className="w-5 h-5" /> My Orders
                        </button>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Slide indicators */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
            {heroSlides.map((_, i) => (
              <button key={i} onClick={() => setCurrentSlide(i)}
                style={{ height: 8, borderRadius: 9999, border: 'none', cursor: 'pointer',
                  background: i === currentSlide ? 'white' : 'rgba(255,255,255,0.5)',
                  width: i === currentSlide ? 32 : 8, transition: 'all 0.3s' }} />
            ))}
          </div>
        </div>

        {/* ══ MARQUEE ══════════════════════════════════════════════════ */}
        <div style={{ background: 'linear-gradient(90deg,#ec4899,#a855f7)', color: 'white', padding: '14px 0', overflow: 'hidden' }}>
          <div className="animate-marquee-custom" style={{ display: 'flex', whiteSpace: 'nowrap', width: 'max-content' }}>
            {['✨ FREE SHIPPING ON ORDERS OVER $50','🎁 20% OFF ON FIRST ORDER','💄 NEW ARRIVALS EVERY WEEK','⭐ CERTIFIED BEAUTICIANS ONLY',
              '✨ FREE SHIPPING ON ORDERS OVER $50','🎁 20% OFF ON FIRST ORDER','💄 NEW ARRIVALS EVERY WEEK','⭐ CERTIFIED BEAUTICIANS ONLY'].map((t, i) => (
              <span key={i} style={{ fontSize: 15, fontWeight: 600, margin: '0 40px' }}>{t}</span>
            ))}
          </div>
        </div>

        {/* ══ STATS ════════════════════════════════════════════════════ */}
        <div className="container mx-auto px-4 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <Reveal key={i} delay={i * 120}>
                <TiltCard strength={10} className="stat-card" >
                  <div style={{ textAlign: 'center', padding: '28px 20px', background: 'white',
                    borderRadius: 20, boxShadow: '0 4px 24px rgba(236,72,153,0.08)',
                    border: '1px solid rgba(236,72,153,0.08)', cursor: 'default' }}>
                    <div className="stat-icon" style={{ color: '#ec4899', display: 'flex', justifyContent: 'center', marginBottom: 12 }}>{stat.icon}</div>
                    <div style={{ fontSize: 30, fontWeight: 800, color: '#1f2937', marginBottom: 4 }}>
                      <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                    </div>
                    <div style={{ color: '#6b7280', fontSize: 14 }}>{stat.label}</div>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>

        {/* ══ CATEGORIES ═══════════════════════════════════════════════ */}
        <div className="container mx-auto px-4 py-16">
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 48 }}>
              <h2 style={{ fontSize: 36, fontWeight: 800, color: '#1f2937', marginBottom: 8 }}>Shop by Category</h2>
              <p style={{ color: '#6b7280' }}>Explore our wide range of beauty products</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((cat, i) => (
              <Reveal key={i} delay={i * 80} direction="up">
                <TiltCard strength={15}>
                  <div style={{ background: 'white', padding: '28px 16px', borderRadius: 20, textAlign: 'center',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.06)', cursor: 'pointer',
                    transition: 'box-shadow 0.3s', border: '1px solid rgba(236,72,153,0.07)' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 12px 40px rgba(236,72,153,0.18)'}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.06)'}
                  >
                    <div style={{ fontSize: 44, marginBottom: 12, display: 'block',
                      transition: 'transform 0.3s',
                      animation: `cardFloat ${3.5 + i * 0.3}s ease-in-out ${i * 0.2}s infinite` }}>
                      {cat.icon}
                    </div>
                    <h3 style={{ fontWeight: 700, color: '#1f2937', marginBottom: 4, fontSize: 15 }}>{cat.name}</h3>
                    <p style={{ fontSize: 12, color: '#9ca3af' }}>{cat.count}</p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>

        {/* ══ FEATURED PRODUCTS ════════════════════════════════════════ */}
        <div style={{ background: 'linear-gradient(135deg,#fdf2f8 0%,#f5f3ff 100%)', padding: '64px 0' }}>
          <div className="container mx-auto px-4">
            <Reveal>
              <div style={{ textAlign: 'center', marginBottom: 48 }}>
                <h2 style={{ fontSize: 36, fontWeight: 800, color: '#1f2937', marginBottom: 8 }}>Featured Products</h2>
                <p style={{ color: '#6b7280' }}>Handpicked favorites just for you</p>
              </div>
            </Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product, i) => (
                <Reveal key={i} delay={i * 100} direction="up">
                  <TiltCard strength={12} className="tilt-product">
                    <div style={{ background: 'white', borderRadius: 24, overflow: 'hidden',
                      boxShadow: '0 4px 24px rgba(0,0,0,0.07)', transition: 'box-shadow 0.3s',
                      border: '1px solid rgba(236,72,153,0.06)' }}
                      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 20px 60px rgba(236,72,153,0.15)'}
                      onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.07)'}
                    >
                      <div style={{ position: 'relative', height: 180,
                        background: 'linear-gradient(135deg,#fce7f3,#ede9fe)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span className="product-emoji" style={{ fontSize: 64 }}>{product.image}</span>
                        <span style={{ position: 'absolute', top: 12, right: 12,
                          background: tagColor[product.tag] || '#ec4899',
                          color: 'white', fontSize: 11, fontWeight: 700,
                          padding: '4px 12px', borderRadius: 9999 }}>{product.tag}</span>
                      </div>
                      <div style={{ padding: '16px 20px 20px' }}>
                        <h3 style={{ fontWeight: 700, color: '#1f2937', marginBottom: 8 }}>{product.name}</h3>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                          <span style={{ fontSize: 22, fontWeight: 800, color: '#ec4899' }}>{product.price}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Star style={{ width: 14, height: 14, fill: '#facc15', color: '#facc15' }} />
                            <span style={{ fontSize: 13, color: '#6b7280' }}>{product.rating}</span>
                          </div>
                        </div>
                        <button style={{ width: '100%', padding: '10px 0', borderRadius: 12, border: 'none',
                          background: 'linear-gradient(90deg,#ec4899,#a855f7)', color: 'white',
                          fontWeight: 700, cursor: 'pointer', transition: 'opacity 0.2s, transform 0.2s' }}
                          onMouseEnter={e => { e.currentTarget.style.opacity = '0.9'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                          onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = ''; }}>
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* ══ BEAUTICIANS ══════════════════════════════════════════════ */}
        <div style={{ background: 'linear-gradient(135deg,#f5f3ff 0%,#fdf2f8 100%)', padding: '64px 0' }}>
          <div className="container mx-auto px-4">
            <Reveal>
              <div style={{ textAlign: 'center', marginBottom: 48 }}>
                <h2 style={{ fontSize: 36, fontWeight: 800, color: '#1f2937', marginBottom: 8 }}>Meet Our Expert Beauticians</h2>
                <p style={{ color: '#6b7280' }}>Certified professionals ready to serve you</p>
              </div>
            </Reveal>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <div style={{ width: 48, height: 48, border: '3px solid #f3f4f6', borderTop: '3px solid #ec4899',
                  borderRadius: '50%', animation: 'spin3d 0.8s linear infinite', margin: '0 auto' }} />
                <p style={{ color: '#6b7280', marginTop: 16 }}>Loading beauticians...</p>
              </div>
            ) : beauticians.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                  {beauticians.map((b, i) => (
                    <Reveal key={b._id} delay={i * 150} direction="up">
                      <TiltCard strength={10}>
                        <div style={{ background: 'white', borderRadius: 24, overflow: 'hidden',
                          boxShadow: '0 4px 24px rgba(0,0,0,0.07)', transition: 'box-shadow 0.3s' }}
                          onMouseEnter={e => e.currentTarget.style.boxShadow = '0 20px 60px rgba(167,139,250,0.2)'}
                          onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.07)'}
                        >
                          <div style={{ position: 'relative', height: 220, overflow: 'hidden',
                            background: 'linear-gradient(135deg,#fce7f3,#ede9fe)' }}>
                            <img src={getProfileImage(b)} alt={b.fullName}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }}
                              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
                              onMouseLeave={e => e.currentTarget.style.transform = ''}
                              onError={e => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(b.fullName)}&size=400&background=ec4899&color=fff`; }}
                            />
                            <div style={{ position: 'absolute', top: 12, right: 12,
                              background: '#3b82f6', color: 'white', padding: '6px 14px',
                              borderRadius: 9999, fontSize: 12, fontWeight: 600,
                              display: 'flex', alignItems: 'center', gap: 4,
                              boxShadow: '0 4px 12px rgba(59,130,246,0.4)' }}>
                              <Award style={{ width: 12, height: 12 }} /> Verified
                            </div>
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0,
                              background: 'linear-gradient(to top,rgba(0,0,0,0.7),transparent)', padding: '20px 16px 12px' }}>
                              <h3 style={{ fontWeight: 700, color: 'white', marginBottom: 2 }}>{b.fullName}</h3>
                              <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13 }}>{b.specialty || 'Beauty Professional'}</p>
                            </div>
                          </div>

                          <div style={{ padding: 24 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 13, color: '#6b7280' }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <MapPin style={{ width: 14, height: 14 }} />{b.location}
                              </span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <ClockIcon style={{ width: 14, height: 14 }} />{b.experience}
                              </span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                              paddingBottom: 16, marginBottom: 16, borderBottom: '1px solid #f3f4f6' }}>
                              <Star style={{ width: 18, height: 18, fill: '#facc15', color: '#facc15' }} />
                              <span style={{ fontWeight: 700, fontSize: 18 }}>5.0</span>
                              <span style={{ fontSize: 13, color: '#9ca3af' }}>(New)</span>
                            </div>
                            {b.services?.length > 0 && (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginBottom: 16 }}>
                                {b.services.slice(0, 3).map((s, idx) => (
                                  <span key={idx} style={{ padding: '4px 12px', background: '#fce7f3',
                                    color: '#ec4899', fontSize: 11, fontWeight: 600, borderRadius: 9999 }}>{s}</span>
                                ))}
                                {b.services.length > 3 && (
                                  <span style={{ padding: '4px 12px', background: '#f3f4f6',
                                    color: '#6b7280', fontSize: 11, fontWeight: 600, borderRadius: 9999 }}>+{b.services.length - 3}</span>
                                )}
                              </div>
                            )}
                            {b.priceRange && (
                              <div style={{ textAlign: 'center', marginBottom: 16, color: '#ec4899', fontWeight: 700, fontSize: 17 }}>
                                {b.priceRange}
                              </div>
                            )}
                            <Link to="/beauticians">
                              <button onClick={() => setCurrentPage('beauticians')}
                                style={{ width: '100%', padding: '12px 0', borderRadius: 12, border: 'none',
                                  background: 'linear-gradient(90deg,#ec4899,#7c3aed)', color: 'white',
                                  fontWeight: 700, cursor: 'pointer', transition: 'opacity 0.2s, transform 0.2s',
                                  boxShadow: '0 4px 16px rgba(236,72,153,0.3)' }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(236,72,153,0.4)'; }}
                                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 16px rgba(236,72,153,0.3)'; }}>
                                Book Now
                              </button>
                            </Link>
                          </div>
                        </div>
                      </TiltCard>
                    </Reveal>
                  ))}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <Link to="/beauticians">
                    <button onClick={() => setCurrentPage('beauticians')}
                      style={{ padding: '14px 36px', background: 'linear-gradient(90deg,#7c3aed,#a855f7)',
                        color: 'white', fontWeight: 700, borderRadius: 9999, border: 'none', cursor: 'pointer',
                        display: 'inline-flex', alignItems: 'center', gap: 8,
                        boxShadow: '0 8px 24px rgba(124,58,237,0.3)', transition: 'transform 0.2s, box-shadow 0.2s' }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(124,58,237,0.4)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 24px rgba(124,58,237,0.3)'; }}>
                      View All Beauticians <ArrowRight style={{ width: 18, height: 18 }} />
                    </button>
                  </Link>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>💼</div>
                <p style={{ color: '#6b7280', fontSize: 18, marginBottom: 8 }}>No beauticians available yet</p>
                <p style={{ color: '#9ca3af' }}>Check back soon for our expert professionals!</p>
              </div>
            )}
          </div>
        </div>

        {/* ══ TESTIMONIALS ═════════════════════════════════════════════ */}
        <div className="container mx-auto px-4 py-16">
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 48 }}>
              <h2 style={{ fontSize: 36, fontWeight: 800, color: '#1f2937', marginBottom: 8 }}>What Our Customers Say</h2>
              <p style={{ color: '#6b7280' }}>Real reviews from real beauty enthusiasts</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <Reveal key={i} delay={i * 150} direction={i === 0 ? 'left' : i === 2 ? 'right' : 'up'}>
                <TiltCard strength={8}>
                  <div style={{ background: 'white', padding: '28px 24px', borderRadius: 24,
                    boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid rgba(236,72,153,0.07)',
                    transition: 'box-shadow 0.3s' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 16px 48px rgba(236,72,153,0.12)'}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.06)'}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                      <div style={{ fontSize: 40, animation: `cardFloat ${4 + i * 0.5}s ease-in-out infinite` }}>{t.image}</div>
                      <div>
                        <h4 style={{ fontWeight: 700, color: '#1f2937' }}>{t.name}</h4>
                        <div style={{ display: 'flex', gap: 2 }}>
                          {[...Array(t.rating)].map((_, j) => (
                            <Star key={j} style={{ width: 14, height: 14, fill: '#facc15', color: '#facc15' }} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p style={{ color: '#6b7280', fontStyle: 'italic', lineHeight: 1.6 }}>"{t.review}"</p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>

        {/* ══ NEWSLETTER ═══════════════════════════════════════════════ */}
        <div style={{ background: 'linear-gradient(135deg,#ec4899,#a855f7)', padding: '64px 0', position: 'relative', overflow: 'hidden' }}>
          <FloatingOrbs />
          <div className="container mx-auto px-4" style={{ position: 'relative', zIndex: 1 }}>
            <Reveal>
              <div style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center', color: 'white' }}>
                <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 12 }}>Stay in the Glow</h2>
                <p style={{ fontSize: 18, opacity: 0.9, marginBottom: 32 }}>Subscribe to get exclusive offers, beauty tips, and new arrivals</p>
                <div style={{ display: 'flex', flexDirection: 'row', gap: 12, maxWidth: 420, margin: '0 auto', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <input type="email" placeholder="Enter your email"
                    style={{ flex: 1, minWidth: 200, padding: '14px 24px', borderRadius: 9999, border: 'none',
                      color: '#1f2937', outline: 'none', fontSize: 15, boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }} />
                  <button style={{ padding: '14px 28px', background: 'white', color: '#ec4899', fontWeight: 700,
                    borderRadius: 9999, border: 'none', cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                    transition: 'transform 0.2s, box-shadow 0.2s' }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ''; }}>
                    Subscribe
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* ══ CTA ══════════════════════════════════════════════════════ */}
        <div className="container mx-auto px-4 py-16">
          <Reveal>
            <TiltCard strength={6}>
              <div style={{ background: 'linear-gradient(135deg,#fce7f3,#ede9fe)', borderRadius: 32, padding: '64px 40px',
                textAlign: 'center', boxShadow: '0 8px 40px rgba(236,72,153,0.1)', position: 'relative', overflow: 'hidden' }}>
                {/* 3-D spinning gem */}
                <div style={{ fontSize: 64, marginBottom: 16, display: 'inline-block',
                  animation: 'heroFloat 4s ease-in-out infinite' }}>
                  <Sparkles style={{ width: 64, height: 64, color: '#ec4899', display: 'inline' }} />
                </div>
                <h2 style={{ fontSize: 36, fontWeight: 800, color: '#1f2937', marginBottom: 12 }}>Ready to Glow?</h2>
                <p style={{ fontSize: 18, color: '#6b7280', marginBottom: 32, maxWidth: 480, margin: '0 auto 32px' }}>
                  Join thousands of beauty enthusiasts and discover your perfect look
                </p>
                <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link to="/products">
                    <button onClick={() => setCurrentPage('products')}
                      style={{ padding: '14px 36px', background: 'linear-gradient(90deg,#ec4899,#f43f5e)',
                        color: 'white', fontWeight: 700, borderRadius: 9999, border: 'none', cursor: 'pointer',
                        boxShadow: '0 8px 24px rgba(236,72,153,0.35)', transition: 'transform 0.2s, box-shadow 0.2s' }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.06) translateY(-2px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = ''; }}>
                      Start Shopping
                    </button>
                  </Link>
                  <Link to="/beauticians">
                    <button onClick={() => setCurrentPage('beauticians')}
                      style={{ padding: '14px 36px', background: 'linear-gradient(90deg,#7c3aed,#a855f7)',
                        color: 'white', fontWeight: 700, borderRadius: 9999, border: 'none', cursor: 'pointer',
                        boxShadow: '0 8px 24px rgba(124,58,237,0.35)', transition: 'transform 0.2s, box-shadow 0.2s' }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.06) translateY(-2px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = ''; }}>
                      Book Services
                    </button>
                  </Link>
                </div>
              </div>
            </TiltCard>
          </Reveal>
        </div>

      </div>
    </>
  );
}

export default Home;