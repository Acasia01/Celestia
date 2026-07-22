import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../Context/CartContext';
import { useAuth } from '../../Context/AuthContext';
import './CartPage.css';

export default function CartPage() {
  const { items, itemCount, subtotal, shipping, tax, total, removeItem, updateQty } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      toast('Please sign in to checkout', { icon: '🔐' });
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="cart-page-container">
      <div className="cart-page-inner">
        <h1 className="cart-page-title">YOUR BAG ({itemCount})</h1>

        {items.length === 0 ? (
          <div className="cart-empty-state">
            <div className="cart-empty-emoji">🛍️</div>
            <p className="cart-empty-text">Your bag is currently empty</p>
            <p className="cart-empty-subtext">Find some cosmic drops to fill it up! ✦</p>
            <Link to="/shop" className="btn-blk" style={{ marginTop: '1.5rem', display: 'inline-flex' }}>
              Explore Shop
            </Link>
          </div>
        ) : (
          <div className="cart-layout-grid">

            {/* Items Column */}
            <div className="cart-items-column">
              {items.map((item) => (
                <div key={`${item._id}-${item.size}`} className="cart-item-card">
                  {/* Emoji placeholder or cover image */}
                  <div className="cart-item-image">
                    {item.emoji || '✨'}
                  </div>

                  {/* Details */}
                  <div className="cart-item-details">
                    <div className="cart-item-info-header">
                      <p className="cart-item-name">{item.name}</p>
                      <p className="cart-item-price">₹{(item.price * item.qty).toLocaleString('en-IN')}</p>
                    </div>

                    <p className="cart-item-size">Size: <span>{item.size}</span></p>
                    <p className="cart-item-unit-price">Unit Price: ₹{item.price.toLocaleString('en-IN')}</p>

                    <div className="cart-item-actions-row">
                      <div className="cart-qty-picker">
                        <button
                          onClick={() => updateQty(item._id, item.size, item.qty - 1)}
                          className="cart-qty-btn"
                        >
                          −
                        </button>
                        <span className="cart-qty-value">{item.qty}</span>
                        <button
                          onClick={() => updateQty(item._id, item.size, item.qty + 1)}
                          className="cart-qty-btn"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item._id, item.size)}
                        className="cart-item-remove-btn"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary Sidebar */}
            <div className="cart-summary-column">
              <div className="cart-summary-card">
                <h2 className="summary-title">ORDER SUMMARY</h2>

                <div className="summary-details-inner">
                  <div className="summary-row">
                    <span>Subtotal ({itemCount} items)</span>
                    <span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="summary-row">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? 'shipping-free' : ''}>
                      {shipping === 0 ? 'FREE' : `₹${shipping}`}
                    </span>
                  </div>

                  <div className="summary-row">
                    <span>GST (18%)</span>
                    <span>₹{tax.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="summary-row total-row">
                    <span>Total</span>
                    <span>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="summary-actions">
                  <button onClick={handleCheckout} className="btn-blk btn-checkout">
                    Proceed to Checkout →
                  </button>
                  <Link to="/shop" className="btn-ghost btn-keep-shopping">
                    Keep Shopping
                  </Link>
                </div>

                <p className="summary-disclaimer">
                  ✦ Taxes & shipping calculated at checkout. Safe & secure payment methods.
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
