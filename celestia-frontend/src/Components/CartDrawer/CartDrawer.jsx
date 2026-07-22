import { useNavigate } from 'react-router-dom';
import { useCart } from '../../Context/CartContext';
import { useAuth } from '../../Context/AuthContext';
import './CartDrawer.css';

export default function CartDrawer({ open, onClose, onAuthOpen }) {
  const { items, itemCount, subtotal, shipping, tax, total, removeItem, updateQty } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) { onClose(); onAuthOpen(); return; }
    onClose(); navigate('/checkout');
  };

  return (
    <>
      {open && <div onClick={onClose} className="cart-drawer-overlay" />}
      <div className={`cart-drawer-panel ${open ? 'open' : 'closed'}`}>
        {/* Header */}
        <div className="cart-drawer-header">
          <span className="cart-drawer-title">
            YOUR BAG ({itemCount})
          </span>
          <button onClick={onClose} className="cart-drawer-close">✕</button>
        </div>

        {/* Items */}
        <div className="cart-drawer-body">
          {items.length === 0 ? (
            <div className="cart-drawer-empty">
              <div className="cart-drawer-empty-emoji">🛍️</div>
              <p className="cart-drawer-empty-title">YOUR BAG IS EMPTY</p>
              <p className="cart-drawer-empty-subtitle">Time to fill it up ✦</p>
            </div>
          ) : items.map((item) => (
            <div key={`${item._id}-${item.size}`} className="cart-drawer-item">
              <div className="cart-drawer-item-img">{item.emoji || '✨'}</div>
              <div className="cart-drawer-item-info">
                <p className="cart-drawer-item-name">{item.name}</p>
                <p className="cart-drawer-item-size">{item.size}</p>
                <div className="cart-drawer-qty-row">
                  <button onClick={() => updateQty(item._id, item.size, item.qty - 1)} className="cart-drawer-qty-btn">−</button>
                  <span className="cart-drawer-qty-val">{item.qty}</span>
                  <button onClick={() => updateQty(item._id, item.size, item.qty + 1)} className="cart-drawer-qty-btn">+</button>
                </div>
                <button onClick={() => removeItem(item._id, item.size)} className="cart-drawer-remove">REMOVE</button>
              </div>
              <p className="cart-drawer-item-price">₹{(item.price * item.qty).toLocaleString('en-IN')}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-drawer-summary">
              <div className="cart-drawer-summary-row">
                <span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="cart-drawer-summary-row">
                <span>Shipping</span><span style={{ color: shipping === 0 ? '#10B981' : undefined }}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
              </div>
              <div className="cart-drawer-summary-row">
                <span>GST (18%)</span><span>₹{tax.toLocaleString('en-IN')}</span>
              </div>
              <div className="cart-drawer-summary-row total">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <button className="cart-drawer-checkout-btn" onClick={handleCheckout}>CHECKOUT →</button>
            <button className="cart-drawer-keep-shopping-btn" onClick={onClose}>KEEP SHOPPING</button>
          </div>
        )}
      </div>
    </>
  );
}
