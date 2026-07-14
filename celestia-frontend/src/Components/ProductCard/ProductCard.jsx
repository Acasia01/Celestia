import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../Context/CartContext';
import { useWishlist } from '../../Context/WishlistContext';
import toast from 'react-hot-toast';
import './ProductCard.css';

const API_BASE =
  import.meta.env.VITE_API_URL?.replace('/api', '') ||
  'http://localhost:5000';

const getImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${API_BASE}${url}`;
};

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { toggle, isWished } = useWishlist();

  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const wished = isWished(product._id);

  const coverImage = product.images?.[0];
  const hasImage = coverImage && !imgError;

  const availableSizes = product.variants
    ?.filter((v) => v.stock > 0)
    .map((v) => v.size)
    .slice(0, 4);

  const handleQuickAdd = (e) => {
    e.stopPropagation();

    const defaultSize = product.variants?.find(
      (v) => v.stock > 0
    )?.size;

    if (!defaultSize) {
      toast.error('Out of stock');
      return;
    }

    addItem({ ...product, size: defaultSize });
    toast.success('Added to bag 🔥');
  };

  const handleWish = async (e) => {
    e.stopPropagation();

    const ok = await toggle(product._id);

    if (!ok) {
      toast('Sign in to save items', { icon: '🔐' });
    }
  };

  const badgeText = product.comparePrice
    ? 'Sale'
    : product.isNewArrival
    ? 'New'
    : product.isBestSeller
    ? 'Best Seller'
    : null;

  return (
    <div
      className="product-card"
      onClick={() => navigate(`/product/${product.slug}`)}
    >
      {/* ── Image Container (Inset & Rounded) ── */}
      <div className="product-image-container">
        {hasImage ? (
          <img
            src={getImageUrl(coverImage)}
            alt={product.name}
            onError={() => setImgError(true)}
            className="product-image"
          />
        ) : (
          <div className="product-image product-fallback">
            {product.emoji || '✨'}
          </div>
        )}

        {badgeText && (
          <span className={`product-badge ${product.comparePrice ? 'sale' : ''}`}>
            {badgeText}
          </span>
        )}

        <button
          className="wishlist-btn"
          onClick={handleWish}
          aria-label="Add to wishlist"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill={wished ? '#C4705A' : 'none'}
            stroke={wished ? '#C4705A' : '#7A6A72'}
            strokeWidth="2.5"
          >
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
          </svg>
        </button>
      </div>

      {/* ── Card Body (Details) ── */}
      <div className="product-details">
        {/* Title */}
        <h3 className="product-title">{product.name}</h3>

        {/* Tags */}
        <div className="product-tags">
          {product.category?.name && (
            <span className="product-tag-item">{product.category.name}</span>
          )}
          {product.rating > 0 && (
            <span className="product-tag-item rating">
              ★ {product.rating}
            </span>
          )}
          <span className="product-tag-item">Organic</span>
        </div>

        {/* Description */}
        <p className="product-description">
          {product.description || 'Delicately crafted luxury drop from the Celestia universe.'}
        </p>

        {/* Options (Sizes) */}
        {availableSizes?.length > 0 && (
          <div className="product-options">
            <span className="options-label">Sizes</span>
            <div className="options-pills">
              {availableSizes.map((size) => (
                <span key={size} className="option-pill">
                  {size}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Footer Area: Price & Action */}
        <div className="product-footer">
          <div className="price-wrap">
            <span className="current-price">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            <span className="delivery-tag">
              {product.price > 4999 ? 'Free shipping' : '+₹150 shipping'}
            </span>
          </div>

          <button
            className="add-to-cart-btn"
            onClick={handleQuickAdd}
          >
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
}