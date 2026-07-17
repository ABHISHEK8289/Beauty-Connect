import React, { useState, useEffect } from 'react';
import { ShoppingBag, Package, CheckCircle, Clock, Mail, LogOut, ChevronDown, ChevronUp, Truck, Sparkles, ArrowRight, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import serverURL from '../../services/serverURL';

function UserProfile() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [imgError, setImgError] = useState(false);

  const user = JSON.parse(
    sessionStorage.getItem('user') || localStorage.getItem('user') || 'null'
  );

  useEffect(() => {
    if (!user) { navigate('/'); return; }
    try {
      const savedOrders = JSON.parse(localStorage.getItem('beautyOrders') || '[]');
      setOrders(savedOrders);
    } catch { setOrders([]); }
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    localStorage.removeItem('user');
    navigate('/');
  };

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  const statusConfig = {
    delivered:  { label: 'Delivered',  color: '#10b981', bg: '#ecfdf5', border: '#6ee7b7', icon: <CheckCircle size={13} /> },
    shipped:    { label: 'Shipped',    color: '#3b82f6', bg: '#eff6ff', border: '#93c5fd', icon: <Truck size={13} /> },
    processing: { label: 'Processing', color: '#f59e0b', bg: '#fffbeb', border: '#fcd34d', icon: <Clock size={13} /> },
  };
  const getStatus = (s) => statusConfig[s] || statusConfig.processing;

  const filteredOrders = activeTab === 'all' ? orders :
    orders.filter(o => (o.status || 'processing') === activeTab);

  const totalSpent = orders.reduce((s, o) => s + (o.total || 0), 0);
  const totalItems = orders.reduce((s, o) => s + (o.items?.reduce((a,i) => a + i.quantity, 0) || 0), 0);
  const initials = (user?.username?.[0] || user?.email?.[0] || '?').toUpperCase();

  // Build profile picture URL
  const profilePicUrl = user?.profilepic
    ? `${serverURL}/uploads/${user.profilepic}`
    : null;

  // Build product image URL
  const getProductImg = (image) => {
    if (!image) return null;
    if (image.startsWith('http')) return image;
    return `${serverURL}/uploads/products/${image}`;
  };

  return (
    <>
      <Header />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');

        .up-page  { font-family: 'DM Sans', sans-serif; }
        .up-serif { font-family: 'Cormorant Garamond', serif; }

        .up-hero {
          background: linear-gradient(135deg, #1a0a2e 0%, #2d1155 40%, #4a1942 70%, #6b2050 100%);
          position: relative; overflow: hidden;
          padding: 56px 24px 96px;
        }
        .up-hero::before {
          content: '';
          position: absolute; inset: 0;
          background:
            radial-gradient(ellipse at 15% 60%, rgba(236,72,153,0.28) 0%, transparent 55%),
            radial-gradient(ellipse at 85% 20%, rgba(139,92,246,0.22) 0%, transparent 50%),
            radial-gradient(ellipse at 55% 90%, rgba(251,191,36,0.12) 0%, transparent 40%);
        }
        .up-hero::after {
          content: '';
          position: absolute; inset: 0;
          background-image: radial-gradient(circle, rgba(255,255,255,0.035) 1px, transparent 1px);
          background-size: 30px 30px;
        }

        .up-avatar-ring {
          background: conic-gradient(from 0deg, #ec4899, #a855f7, #f59e0b, #ec4899);
          padding: 3px; border-radius: 50%;
          animation: spin-ring 6s linear infinite;
          flex-shrink: 0;
        }
        @keyframes spin-ring {
          from { filter: hue-rotate(0deg); }
          to   { filter: hue-rotate(360deg); }
        }
        .up-avatar-inner {
          background: linear-gradient(135deg, #831843, #581c87);
          border-radius: 50%; width: 100%; height: 100%;
          display: flex; align-items: center; justify-content: center;
          overflow: hidden;
        }

        .up-stat {
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.13);
          backdrop-filter: blur(12px);
          border-radius: 18px; padding: 18px 12px; text-align: center;
          transition: all 0.3s;
        }
        .up-stat:hover { background: rgba(255,255,255,0.13); transform: translateY(-3px); }

        .up-panel {
          background: white; border-radius: 28px;
          box-shadow: 0 4px 48px rgba(0,0,0,0.09);
          overflow: hidden; margin-top: -40px; position: relative; z-index: 2;
        }

        .up-tab {
          padding: 8px 20px; border-radius: 100px;
          font-size: 0.76rem; font-weight: 600;
          letter-spacing: 0.05em; text-transform: uppercase;
          border: 1.5px solid transparent; cursor: pointer; transition: all 0.2s;
        }
        .up-tab.active {
          background: linear-gradient(135deg, #ec4899, #a855f7);
          color: white; box-shadow: 0 4px 14px rgba(168,85,247,0.35);
        }
        .up-tab:not(.active) { background: white; color: #6b7280; border-color: #e5e7eb; }
        .up-tab:not(.active):hover { border-color: #e879f9; color: #a855f7; }

        .up-order-card {
          border: 1.5px solid #f3e8ff; border-radius: 20px;
          overflow: hidden; transition: all 0.3s cubic-bezier(0.4,0,0.2,1); background: #fff;
        }
        .up-order-card:hover {
          border-color: #d946ef;
          box-shadow: 0 8px 32px rgba(168,85,247,0.13);
          transform: translateY(-2px);
        }

        .up-order-hd {
          cursor: pointer; padding: 20px 24px;
          display: flex; align-items: center; justify-content: space-between; gap: 12px;
          background: linear-gradient(to right, #fdf4ff, #fafafa); transition: background 0.2s;
        }
        .up-order-hd:hover { background: linear-gradient(to right, #fae8ff, #fdf4ff); }

        .up-expand {
          width: 34px; height: 34px; border-radius: 50%;
          background: #f3e8ff; border: none;
          display: flex; align-items: center; justify-content: center;
          color: #a855f7; cursor: pointer; transition: all 0.2s; flex-shrink: 0;
        }
        .up-expand:hover { background: #ede9fe; transform: scale(1.1); }

        .up-item-row {
          display: flex; align-items: center; gap: 14px;
          padding: 14px 0; border-bottom: 1px solid #faf0ff;
        }
        .up-item-row:last-child { border-bottom: none; }

        .up-product-img {
          width: 58px; height: 58px; border-radius: 14px; flex-shrink: 0;
          background: linear-gradient(135deg, #fdf4ff, #ede9fe);
          border: 1px solid #f3e8ff;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.4rem; overflow: hidden;
        }
        .up-product-img img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform 0.3s;
        }
        .up-item-row:hover .up-product-img img { transform: scale(1.08); }

        .up-empty-orb {
          width: 110px; height: 110px; border-radius: 50%;
          background: linear-gradient(135deg, #fdf4ff, #ede9fe);
          border: 2px dashed #e879f9;
          display: flex; align-items: center; justify-content: center;
          font-size: 2.8rem; margin: 0 auto 24px;
          animation: up-float 3s ease-in-out infinite;
        }
        @keyframes up-float {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(-10px); }
        }

        .up-shop-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 14px 32px;
          background: linear-gradient(135deg, #ec4899, #a855f7);
          color: white; border-radius: 100px;
          font-weight: 600; font-size: 0.9rem; letter-spacing: 0.02em;
          text-decoration: none; transition: all 0.3s;
          box-shadow: 0 4px 20px rgba(168,85,247,0.35);
        }
        .up-shop-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(168,85,247,0.48); }

        .up-logout {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 20px;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.22);
          color: rgba(255,255,255,0.82);
          border-radius: 100px; font-size: 0.82rem; font-weight: 500;
          cursor: pointer; transition: all 0.2s; backdrop-filter: blur(10px);
        }
        .up-logout:hover {
          background: rgba(239,68,68,0.22);
          border-color: rgba(239,68,68,0.45); color: #fca5a5;
        }
      `}</style>

      <div className="up-page" style={{ minHeight: '100vh', background: '#f9f5ff' }}>

        {/* ══ HERO BANNER ══ */}
        <div className="up-hero">
          <div style={{ maxWidth: '880px', margin: '0 auto', position: 'relative', zIndex: 1 }}>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>

                {/* ── Profile Picture ── */}
                <div className="up-avatar-ring" style={{ width: '90px', height: '90px' }}>
                  <div className="up-avatar-inner">
                    {profilePicUrl && !imgError ? (
                      <img
                        src={profilePicUrl}
                        alt={user?.username || 'Profile'}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={() => setImgError(true)}
                      />
                    ) : (
                      <span className="up-serif" style={{ fontSize: '2.2rem', color: '#f9a8d4', fontWeight: 600 }}>
                        {initials}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(249,168,212,0.65)', marginBottom: '5px' }}>
                    My Account
                  </div>
                  <h1 className="up-serif" style={{ fontSize: '2.3rem', color: 'white', margin: 0, lineHeight: 1.1 }}>
                    {user?.username || 'Beauty Lover'}
                  </h1>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '7px' }}>
                    <Mail size={12} color="rgba(249,168,212,0.6)" />
                    <span style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)' }}>{user?.email}</span>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '9px', padding: '4px 12px', background: 'rgba(236,72,153,0.2)', borderRadius: '100px', border: '1px solid rgba(236,72,153,0.3)' }}>
                    <Sparkles size={11} color="#f9a8d4" />
                    <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#f9a8d4' }}>Beauty Member</span>
                  </div>
                </div>
              </div>

              <button className="up-logout" onClick={handleLogout}>
                <LogOut size={14} /> Sign Out
              </button>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '36px' }}>
              {[
                { v: orders.length,               l: 'Orders',     e: '📦' },
                { v: `$${totalSpent.toFixed(0)}`, l: 'Spent',      e: '💳' },
                { v: totalItems,                  l: 'Items Bought',e: '✨' },
              ].map((s, i) => (
                <div key={i} className="up-stat">
                  <div style={{ fontSize: '1.3rem', marginBottom: '6px' }}>{s.e}</div>
                  <div className="up-serif" style={{ fontSize: '1.9rem', color: 'white', lineHeight: 1 }}>{s.v}</div>
                  <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.42)', marginTop: '5px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ══ ORDERS PANEL ══ */}
        <div style={{ maxWidth: '880px', margin: '0 auto', padding: '0 20px 60px' }}>
          <div className="up-panel">

            <div style={{ padding: '32px 32px 0' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '22px' }}>
                <div>
                  <div style={{ fontSize: '0.67rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#d946ef', marginBottom: '6px' }}>
                    Order History
                  </div>
                  <h2 className="up-serif" style={{ fontSize: '2rem', color: '#1e1b2e', margin: 0 }}>My Orders</h2>
                </div>
                {orders.length > 0 && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {['all', 'processing', 'shipped', 'delivered'].map(tab => (
                      <button key={tab} className={`up-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
                        {tab === 'all' ? 'All' : tab}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ height: '1.5px', background: 'linear-gradient(to right, #f3e8ff, #ddd6fe, transparent)' }} />
            </div>

            <div style={{ padding: '20px 24px 28px' }}>

              {/* ── Empty State ── */}
              {filteredOrders.length === 0 && orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '64px 24px' }}>
                  <div className="up-empty-orb">🛍️</div>
                  <h3 className="up-serif" style={{ fontSize: '1.9rem', color: '#1e1b2e', margin: '0 0 10px' }}>
                    Your order history awaits
                  </h3>
                  <p style={{ color: '#9ca3af', maxWidth: '280px', margin: '0 auto 32px', lineHeight: 1.7, fontSize: '0.9rem' }}>
                    Discover our curated collection of premium beauty products.
                  </p>
                  <Link to="/products" className="up-shop-btn">
                    Start Shopping <ArrowRight size={16} />
                  </Link>
                </div>

              ) : filteredOrders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#9ca3af' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🔍</div>
                  <p style={{ fontWeight: 500 }}>No {activeTab} orders</p>
                </div>

              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {filteredOrders.map((order, index) => {
                    const status = getStatus(order.status || 'processing');
                    const isOpen = expandedOrder === index;

                    // Preview thumbnails (first 3 items)
                    const previewImgs = (order.items || []).slice(0, 3);

                    return (
                      <div key={order.id || index} className="up-order-card">

                        {/* Order Header */}
                        <div className="up-order-hd" onClick={() => setExpandedOrder(isOpen ? null : index)}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>

                            {/* Product image previews */}
                            <div style={{ display: 'flex', flexShrink: 0 }}>
                              {previewImgs.map((item, pi) => {
                                const src = getProductImg(item.image);
                                return (
                                  <div key={pi} style={{
                                    width: '44px', height: '44px', borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #fdf4ff, #ede9fe)',
                                    border: '2px solid white',
                                    marginLeft: pi > 0 ? '-10px' : '0',
                                    zIndex: 3 - pi,
                                    overflow: 'hidden',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '1.1rem',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                    position: 'relative',
                                  }}>
                                    {src ? (
                                      <img src={src} alt={item.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                      />
                                    ) : null}
                                    <span style={{ display: src ? 'none' : 'flex', fontSize: '1.1rem' }}>🌸</span>
                                  </div>
                                );
                              })}
                              {(order.items || []).length > 3 && (
                                <div style={{
                                  width: '44px', height: '44px', borderRadius: '12px',
                                  background: 'linear-gradient(135deg, #ec4899, #a855f7)',
                                  border: '2px solid white',
                                  marginLeft: '-10px', zIndex: 0,
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  fontSize: '0.7rem', fontWeight: 700, color: 'white',
                                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                }}>
                                  +{order.items.length - 3}
                                </div>
                              )}
                            </div>

                            <div style={{ minWidth: 0 }}>
                              <div className="up-serif" style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e1b2e', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                Order #{order.id || `ORD-${String(index + 1).padStart(3, '0')}`}
                              </div>
                              <div style={{ fontSize: '0.76rem', color: '#b0b0c0', marginTop: '3px' }}>
                                {order.date ? formatDate(order.date) : '—'} &nbsp;·&nbsp; {order.items?.length || 0} product{order.items?.length !== 1 ? 's' : ''}
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: '5px',
                              padding: '5px 13px', borderRadius: '100px',
                              fontSize: '0.73rem', fontWeight: 700, letterSpacing: '0.02em',
                              color: status.color, background: status.bg,
                              border: `1px solid ${status.border}`,
                            }}>
                              {status.icon} {status.label}
                            </span>
                            <div className="up-serif" style={{ fontSize: '1.35rem', color: '#1e1b2e', fontWeight: 600, whiteSpace: 'nowrap' }}>
                              ${(order.total || 0).toFixed(2)}
                            </div>
                            <button className="up-expand">
                              {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            </button>
                          </div>
                        </div>

                        {/* ── Expanded Body ── */}
                        {isOpen && (
                          <div style={{ padding: '0 24px 24px', borderTop: '1.5px solid #faf0ff' }}>
                            <div style={{ paddingTop: '20px' }}>
                              <div style={{ fontSize: '0.67rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#c084fc', marginBottom: '8px' }}>
                                Items in this order
                              </div>

                              {(order.items || []).map((item, i) => {
                                const src = getProductImg(item.image);
                                return (
                                  <div key={i} className="up-item-row">
                                    {/* Product Image */}
                                    <div className="up-product-img">
                                      {src ? (
                                        <img src={src} alt={item.name}
                                          onError={e => { e.target.style.display = 'none'; e.target.parentNode.innerHTML = '<span style="font-size:1.4rem">🌸</span>'; }}
                                        />
                                      ) : <span>🌸</span>}
                                    </div>

                                    <div style={{ flex: 1, minWidth: 0 }}>
                                      <div style={{ fontWeight: 600, color: '#1e1b2e', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {item.name}
                                      </div>
                                      {item.brand && (
                                        <div style={{ fontSize: '0.72rem', color: '#a855f7', fontWeight: 600, marginTop: '2px' }}>{item.brand}</div>
                                      )}
                                      <div style={{ fontSize: '0.75rem', color: '#b0b0c0', marginTop: '2px' }}>
                                        Qty: {item.quantity} &nbsp;·&nbsp; ${item.price?.toFixed(2)} each
                                      </div>
                                    </div>

                                    <div style={{ fontWeight: 700, color: '#1e1b2e', fontSize: '0.95rem', flexShrink: 0 }}>
                                      ${(item.price * item.quantity).toFixed(2)}
                                    </div>
                                  </div>
                                );
                              })}

                              {/* Order total */}
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px', padding: '16px 20px', background: 'linear-gradient(to right, #fdf4ff, #f5f3ff)', borderRadius: '16px' }}>
                                <div>
                                  <div style={{ fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#b0b0c0', marginBottom: '3px' }}>Order Total</div>
                                  <div className="up-serif" style={{ fontSize: '1.7rem', background: 'linear-gradient(135deg, #ec4899, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                    ${(order.total || 0).toFixed(2)}
                                  </div>
                                </div>
                                <span style={{
                                  display: 'inline-flex', alignItems: 'center', gap: '5px',
                                  padding: '8px 16px', borderRadius: '100px',
                                  color: status.color, background: status.bg,
                                  border: `1px solid ${status.border}`,
                                  fontSize: '0.78rem', fontWeight: 700
                                }}>
                                  {status.icon} {status.label}
                                </span>
                              </div>

                              {order.address && (
                                <div style={{ marginTop: '10px', padding: '11px 16px', background: '#f9f9ff', borderRadius: '12px', fontSize: '0.8rem', color: '#6b7280' }}>
                                  <span style={{ fontWeight: 600, color: '#4b5563' }}>Deliver to: </span>{order.address}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {orders.length > 0 && (
            <div style={{ textAlign: 'center', marginTop: '28px' }}>
              <Link to="/products" className="up-shop-btn">
                <ShoppingBag size={16} /> Continue Shopping
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default UserProfile;
