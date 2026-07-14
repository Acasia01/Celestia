import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext';
import { useCart } from '../../Context/CartContext';
import { useWishlist } from '../../Context/WishlistContext';
import toast from 'react-hot-toast';
import './Navbar.css';

const MARQUEE_ITEMS = [
  'Free shipping over ₹4,999',
  'New arrivals weekly',
  '8 categories — one universe',
  'Celestia — wear the cosmos',
  'Easy 30-day returns',
  'Bold. Feminine. Unbothered.',
];

export default function Navbar({ onCartOpen, onAuthOpen }) {
  const { user } = useAuth();
  const { itemCount } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const activeCat = location.pathname.startsWith('/shop/')
    ? decodeURIComponent(location.pathname.split('/shop/')[1])
    : null;

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  return (
    <div ref={menuRef} className="navbar-global-wrapper">
      {/* ── Marquee ── */}
      <div className="marquee-bar" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((i) => (
            <React.Fragment key={i}>
              {MARQUEE_ITEMS.map((t, j) => (
                <React.Fragment key={j}>
                  <span className="marquee-text">{t}</span>
                  <span className="marquee-star">✦</span>
                </React.Fragment>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      <nav className="nav">
        <div className="inner">

          {/* ── Logo ── */}
          <Link to="/" className="logo" onClick={closeMenu}>
            <img src="/logo.png" alt="Celestia Logo" className="logo-img" />
          </Link>

          {/* ── Desktop navigation links ── */}
          <ul className="cats">
            <li>
              <Link
                to="/"
                className={`cat-link ${location.pathname === '/' ? 'active' : ''}`}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                className={`cat-link ${location.pathname.startsWith('/shop') ? 'active' : ''}`}
              >
                Shop
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className={`cat-link ${location.pathname === '/contact' ? 'active' : ''}`}
              >
                Contact Us
              </Link>
            </li>
            <li>
              <Link
                to="/about"
                className={`cat-link ${location.pathname === '/about' ? 'active' : ''}`}
              >
                About Us
              </Link>
            </li>
          </ul>

          {/* ── Right actions ── */}
          <div className="right">

            {/* Admin Panel link — only for admin users */}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={closeMenu}
                className="admin-button"
              >
                Admin Panel
              </Link>
            )}

            {/* Account button */}
            <button
              className="icon-btn"
              onClick={user ? () => { navigate('/profile'); closeMenu(); } : onAuthOpen}
              aria-label={user ? 'Profile' : 'Sign in'}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="7" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
              <span className="btn-label">{user ? user.name.split(' ')[0] : 'Sign In'}</span>
            </button>

            {/* Wishlist */}
            <button
              className="icon-btn"
              onClick={() => {
                if (user) {
                  navigate('/wishlist');
                } else {
                  onAuthOpen();
                }
              }}
              aria-label="Wishlist"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill={wishlist.length > 0 ? '#C4705A' : 'none'}
                stroke={wishlist.length > 0 ? '#C4705A' : 'currentColor'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span className="btn-label">Wishlist</span>
              {wishlist.length > 0 && <span className="badge badge-wish">{wishlist.length}</span>}
            </button>

            {/* Cart */}
            <button className="icon-btn" onClick={onCartOpen} aria-label="Open bag">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
              <span className="btn-label">Bag</span>
              {itemCount > 0 && <span className="badge">{itemCount}</span>}
            </button>

            {/* Hamburger — mobile only */}
            <button
              className={`hamburger ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile menu slide-in drawer backdrop ── */}
      <div className={`mobile-menu-backdrop ${menuOpen ? 'open' : ''}`} onClick={closeMenu} />

      {/* ── Mobile drawer ── */}
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`} aria-hidden={!menuOpen}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1.5px solid #1A1218' }}>
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.8rem', letterSpacing: '0.04em' }}>CELESTIA</span>
          <button onClick={closeMenu} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#7A6A72' }}>✕</button>
        </div>

        {user?.role === 'admin' && (
          <Link to="/admin" className="mobile-cat-link" onClick={closeMenu}>
            ⚙ Admin Panel
          </Link>
        )}
        <Link
          to="/"
          className={`mobile-cat-link ${location.pathname === '/' ? 'active' : ''}`}
          onClick={closeMenu}
        >
          Home
        </Link>
        <Link
          to="/shop"
          className={`mobile-cat-link ${location.pathname.startsWith('/shop') ? 'active' : ''}`}
          onClick={closeMenu}
        >
          Shop
        </Link>
        <Link
          to="/contact"
          className={`mobile-cat-link ${location.pathname === '/contact' ? 'active' : ''}`}
          onClick={closeMenu}
        >
          Contact Us
        </Link>
        <Link
          to="/about"
          className={`mobile-cat-link ${location.pathname === '/about' ? 'active' : ''}`}
          onClick={closeMenu}
        >
          About Us
        </Link>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.8rem', paddingTop: '2rem' }}>
          {user ? (
            <>
              <div style={{ fontSize: '0.78rem', color: '#7A6A72', textAlign: 'center' }}>Signed in as <strong>{user.name}</strong></div>
              <Link to="/profile" className="btn-ghost" style={{ justifyContent: 'center' }} onClick={closeMenu}>Account Profile</Link>
            </>
          ) : (
            <button className="btn-blk" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { closeMenu(); onAuthOpen(); }}>Sign In</button>
          )}
        </div>
      </div>
    </div>
  );
}