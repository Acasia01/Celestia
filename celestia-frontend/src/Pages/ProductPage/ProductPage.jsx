import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../Services/api';
import { useCart } from '../../Context/CartContext';
import { useWishlist } from '../../Context/WishlistContext';
import toast from 'react-hot-toast';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const getImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${API_BASE}${url}`;
};

export default function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { toggle, isWished } = useWishlist();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    api.get(`/products/${slug}`)
      .then((r) => {
        setProduct(r.data.product);
        setSize(r.data.product.variants?.find((v) => v.stock > 0)?.size || '');
        setActiveImg(0);
        setLoading(false);
      })
      .catch(() => { setLoading(false); navigate('/shop'); });
  }, [slug, navigate]);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '6rem' }}>
      <span className="spinner" />
    </div>
  );
  if (!product) return null;

  const selectedVariant = product.variants?.find((v) => v.size === size);
  const inStock = selectedVariant?.stock > 0;
  const wished = isWished(product._id);
  const images = product.images?.length ? product.images : [];
  const hasImages = images.length > 0;

  const handleAddToCart = () => {
    if (!size) { toast.error('Please select a size'); return; }
    if (!inStock) { toast.error('Out of stock'); return; }
    addItem({ ...product, size, qty });
    toast.success('Added to bag 🔥');
  };

  const handleBuyNow = () => {
    if (!size) { toast.error('Please select a size'); return; }
    if (!inStock) { toast.error('Out of stock'); return; }
    addItem({ ...product, size, qty });
    navigate('/checkout');
  };

  const handleWishToggle = async () => {
    const ok = await toggle(product._id);
    if (!ok) {
      toast('Sign in to save items', { icon: '🔐' });
    } else {
      toast.success(wished ? 'Removed from wishlist' : 'Added to wishlist 💖');
    }
  };

  return (
    <div className="product-details-container">
      <style>{`
        .product-details-container {
          max-width: 1280px;
          margin: 0 auto;
          padding: clamp(1.5rem, 4vw, 2.5rem) 1.5rem;
        }

        .back-btn {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #7A6A72;
          margin-bottom: 2rem;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: color 0.15s;
        }

        .back-btn:hover {
          color: #1A1218;
        }

        /* 2 Column Details Layout */
        .details-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 3.5rem;
          align-items: start;
        }

        /* Image Gallery */
        .gallery-wrap {
          display: flex;
          flex-direction: column;
          gap: 12px;
          width: 100%;
        }

        .main-img-box {
          aspect-ratio: 1;
          background: #F0E4DC;
          border: 1.5px solid #1A1218;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          position: relative;
          border-radius: 8px;
        }

        .main-img-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .img-counter {
          position: absolute;
          bottom: 12px;
          right: 12px;
          background: rgba(26, 18, 24, 0.65);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 20px;
        }

        .thumbs-strip {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding-bottom: 6px;
          scrollbar-width: thin;
        }

        .thumb-box {
          width: 72px;
          height: 72px;
          flex-shrink: 0;
          border-radius: 6px;
          overflow: hidden;
          cursor: pointer;
          background: #F0E4DC;
          transition: border-color 0.15s;
          box-sizing: border-box;
        }

        /* Info column */
        .info-col {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .prod-category {
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #C4705A;
          margin-bottom: 6px;
        }

        .prod-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(2.2rem, 4vw, 3.2rem);
          line-height: 1.05;
          letter-spacing: 0.03em;
          color: #1A1218;
          margin: 0 0 8px 0;
        }

        .price-row {
          display: flex;
          align-items: baseline;
          gap: 10px;
        }

        .price-current {
          font-size: 1.4rem;
          font-weight: 700;
        }

        .price-compare {
          font-size: 1.05rem;
          color: #7A6A72;
          text-decoration: line-through;
          font-weight: 400;
        }

        .prod-description {
          font-size: 0.88rem;
          line-height: 1.75;
          color: #7A6A72;
        }

        .section-label {
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #7A6A72;
          margin-bottom: 8px;
        }

        /* Size picker */
        .size-picker {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .size-btn {
          border: 1.5px solid rgba(26, 18, 24, 0.2);
          background: transparent;
          color: #1A1218;
          font-family: inherit;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 8px 16px;
          min-width: 48px;
          height: 40px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s;
        }

        .size-btn:hover {
          border-color: #1A1218;
        }

        .size-btn.active {
          border-color: #1A1218;
          background: #1A1218;
          color: #FDFBF9;
        }

        .size-btn:disabled {
          color: #ccc;
          border-color: rgba(26, 18, 24, 0.1);
          text-decoration: line-through;
          cursor: not-allowed;
        }

        /* Quantity controls */
        .qty-controls {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .qty-btn {
          width: 42px;
          height: 42px;
          border: 1.5px solid #1A1218;
          background: transparent;
          cursor: pointer;
          font-weight: 700;
          font-size: 1.2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.15s;
        }

        .qty-btn:hover {
          background: #F7EEE8;
        }

        .qty-value {
          min-width: 32px;
          text-align: center;
          font-weight: 700;
          font-size: 1rem;
        }

        /* Action Buttons */
        .action-btns-wrap {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 1rem;
        }

        .btn-large {
          width: 100%;
          min-height: 52px;
          font-size: 0.75rem;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .prod-info-footer-text {
          font-size: 0.72rem;
          color: #7A6A72;
          letter-spacing: 0.06em;
          text-align: center;
          margin-top: 0.5rem;
        }

        /* Tablet & Mobile Layout Shifts */
        @media (max-width: 1024px) {
          .details-grid {
            gap: 2rem;
          }
        }

        @media (max-width: 768px) {
          .details-grid {
            grid-template-columns: 1fr; /* stack vertically */
            gap: 2.2rem;
          }

          .back-btn {
            margin-bottom: 1.5rem;
          }

          .prod-name {
            font-size: 2.4rem;
          }

          .size-btn {
            height: 44px; /* larger tap targets on mobile */
            font-size: 0.8rem;
          }

          .qty-btn {
            width: 46px; /* larger tap targets on mobile */
            height: 46px;
          }

          .btn-large {
            min-height: 54px; /* full width block buttons for thumbs */
          }
        }
      `}</style>

      {/* Back button */}
      <button onClick={() => navigate(-1)} className="back-btn">
        ← Back to drops
      </button>

      {/* Grid */}
      <div className="details-grid">

        {/* Gallery Column */}
        <div className="gallery-wrap">
          <div className="main-img-box">
            {hasImages ? (
              <img
                src={getImageUrl(images[activeImg])}
                alt={product.name}
                onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
              />
            ) : null}
            <div style={{ fontSize: '8rem', display: hasImages ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
              {product.emoji}
            </div>
            {images.length > 1 && (
              <div className="img-counter">
                {activeImg + 1} / {images.length}
              </div>
            )}
          </div>

          {/* Thumbnail list strip */}
          {images.length > 1 && (
            <div className="thumbs-strip">
              {images.map((img, i) => (
                <div
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className="thumb-box"
                  style={{ border: `2px solid ${activeImg === i ? '#C4705A' : '#EDE8E3'}` }}
                >
                  <img
                    src={getImageUrl(img)}
                    alt={`${product.name} thumbnail ${i + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Column */}
        <div className="info-col">
          <div>
            <p className="prod-category">{product.category?.name || product.category}</p>
            <h1 className="prod-name">{product.name}</h1>
            <div className="price-row">
              <span className="price-current">₹{product.price.toLocaleString('en-IN')}</span>
              {product.comparePrice && (
                <span className="price-compare">
                  ₹{product.comparePrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>

          <p className="prod-description">{product.description}</p>

          {/* Size picker */}
          <div>
            <p className="section-label">Select Size</p>
            <div className="size-picker">
              {product.variants?.map((v) => (
                <button
                  key={v.size}
                  onClick={() => setSize(v.size)}
                  disabled={v.stock === 0}
                  className={`size-btn ${size === v.size ? 'active' : ''}`}
                >
                  {v.size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity picker */}
          <div>
            <p className="section-label">Quantity</p>
            <div className="qty-controls">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="qty-btn">−</button>
              <span className="qty-value">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="qty-btn">+</button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="action-btns-wrap">
            <button
              className="btn-blk btn-large"
              onClick={handleAddToCart}
              disabled={!inStock}
            >
              {inStock ? `Add to Bag — ₹${(product.price * qty).toLocaleString('en-IN')}` : 'Out of Stock'}
            </button>
            <button
              className="btn-ghost btn-large"
              onClick={handleBuyNow}
              disabled={!inStock}
            >
              Buy Now ✦
            </button>
            <button className="btn-ghost btn-large" style={{ color: wished ? '#C4705A' : '#1A1218', borderColor: wished ? '#C4705A' : '#1A1218' }} onClick={handleWishToggle}>
              {wished ? '♥ Saved to Wishlist' : '♡ Add to Wishlist'}
            </button>
          </div>

          <p className="prod-info-footer-text">
            ✦ Free shipping over ₹4,999 · 30-day returns · GST included
          </p>
        </div>
      </div>
    </div>
  );
}