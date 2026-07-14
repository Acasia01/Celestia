import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../Context/CartContext';
import { useAuth } from '../../Context/AuthContext';
import api from '../../Services/api';
import toast from 'react-hot-toast';

const STEPS = ['Shipping', 'Payment', 'Review'];

const Field = ({ label, ...props }) => (
  <div className="field">
    <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A6A72', marginBottom: 6 }}>{label}</label>
    <input {...props} className="checkout-input" />
  </div>
);

export default function CheckoutPage() {
  const { items, subtotal, shipping, tax, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [shipping_info, setShippingInfo] = useState({
    fullName: user?.name || '', email: user?.email || '', phone: '',
    line1: '', line2: '', city: '', state: '', pincode: '', country: 'India',
  });
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });

  const set = (setter) => (k) => (e) => setter(s => ({ ...s, [k]: e.target.value }));

  if (items.length === 0) {
    navigate('/shop'); return null;
  }

  const placeOrder = async () => {
    setLoading(true);
    try {
      const orderItems = items.map(i => ({ productId: i._id, size: i.size, qty: i.qty }));
      const { data } = await api.post('/orders', { items: orderItems, shipping: shipping_info });
      clearCart();
      navigate(`/order-success?orderId=${data.order._id}&orderNumber=${data.order.orderNumber}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="checkout-page-container">
      <style>{`
        .checkout-page-container {
          max-width: 1100px;
          margin: 0 auto;
          padding: clamp(1.5rem, 4vw, 2.5rem) 1.5rem;
        }

        .checkout-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(2.5rem, 5vw, 3.5rem);
          letter-spacing: 0.04em;
          margin-bottom: 1.5rem;
          border-bottom: 1.5px solid #1A1218;
          padding-bottom: 1rem;
          color: #1A1218;
        }

        /* Responsive Steps Container */
        .step-bar {
          display: flex;
          border: 1.5px solid #1A1218;
          margin-bottom: 2.5rem;
          overflow: hidden;
        }

        .step-item {
          flex: 1;
          padding: 0.85rem 1rem;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          text-align: center;
          border-right: 1px solid #1A1218;
          transition: all 0.2s ease;
        }

        .step-item:last-child {
          border-right: none;
        }

        /* 2-Column Grid Layout */
        .checkout-grid {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 3rem;
          align-items: start;
        }

        /* Inputs & Form styling */
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
        }

        .checkout-input {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.9rem;
          border: 1.5px solid rgba(26, 18, 24, 0.12);
          background: transparent;
          color: #1A1218;
          padding: 0.8rem 1rem;
          width: 100%;
          transition: border-color 0.18s;
          box-sizing: border-box;
          height: 48px; /* touch height target */
        }

        .checkout-input:focus {
          outline: none;
          border-color: #C4705A;
        }

        /* Summary Panel */
        .summary-panel {
          background: #F7EEE8;
          border: 1.5px solid #1A1218;
          padding: 2rem;
          position: sticky;
          top: 90px;
        }

        .summary-header {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 1.4rem;
          letter-spacing: 0.04em;
          margin-bottom: 1.2rem;
          padding-bottom: 0.6rem;
          border-bottom: 1.5px solid #1A1218;
          color: #1A1218;
        }

        .summary-item-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.82rem;
          margin-bottom: 0.75rem;
          gap: 0.5rem;
        }

        .checkout-btn-group {
          display: flex;
          gap: 0.8rem;
          margin-top: 1.5rem;
          flex-wrap: wrap;
        }

        .checkout-btn-group button {
          min-height: 48px;
          flex: 1;
        }

        /* RESPONSIVE LAYOUTS */
        @media (max-width: 1024px) {
          .checkout-grid {
            grid-template-columns: 1fr 320px;
            gap: 2rem;
          }
        }

        @media (max-width: 768px) {
          .checkout-grid {
            grid-template-columns: 1fr; /* stack summary vertically */
            gap: 3rem;
          }

          .summary-panel {
            position: static;
          }

          .step-item {
            padding: 0.7rem 0.5rem;
            font-size: 0.65rem;
          }
        }

        @media (max-width: 480px) {
          .form-grid {
            grid-template-columns: 1fr; /* form stacks to single column on narrow mobile */
            gap: 1rem;
          }

          .form-grid > div {
            grid-column: span 1 !important;
          }

          .checkout-btn-group {
            flex-direction: column;
          }

          .checkout-btn-group button {
            width: 100%;
          }
        }
      `}</style>

      <h1 className="checkout-title">CHECKOUT</h1>

      {/* Step Progress Bar */}
      <div className="step-bar">
        {STEPS.map((s, i) => {
          const isPast = i < step;
          const isActive = i === step;
          return (
            <div
              key={s}
              onClick={() => isPast && setStep(i)}
              className="step-item"
              style={{
                cursor: isPast ? 'pointer' : 'default',
                background: isActive ? '#1A1218' : isPast ? '#F7EEE8' : 'transparent',
                color: isActive ? '#FDFBF9' : isPast ? '#C4705A' : '#7A6A72'
              }}
            >
              {isPast ? '✓ ' : ''}{s}
            </div>
          );
        })}
      </div>

      <div className="checkout-grid">
        {/* Left Column - Steps */}
        <div>
          {step === 0 && (
            <div className="form-grid">
              <Field label="Full Name" value={shipping_info.fullName} onChange={set(setShippingInfo)('fullName')} placeholder="Zara Kapoor" required />
              <Field label="Email" type="email" value={shipping_info.email} onChange={set(setShippingInfo)('email')} placeholder="zara@celestia.com" required />
              
              <div className="field" style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A6A72', marginBottom: 6 }}>Address Line 1</label>
                <input className="checkout-input" value={shipping_info.line1} onChange={set(setShippingInfo)('line1')} placeholder="42 Rose Street" required />
              </div>
              
              <div className="field" style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A6A72', marginBottom: 6 }}>Address Line 2 (optional)</label>
                <input className="checkout-input" value={shipping_info.line2} onChange={set(setShippingInfo)('line2')} placeholder="Bandra West" />
              </div>

              <Field label="City" value={shipping_info.city} onChange={set(setShippingInfo)('city')} placeholder="Mumbai" required />
              <Field label="Pincode" value={shipping_info.pincode} onChange={set(setShippingInfo)('pincode')} placeholder="400050" required />
              
              <div className="field" style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A6A72', marginBottom: 6 }}>Phone</label>
                <input className="checkout-input" value={shipping_info.phone} onChange={set(setShippingInfo)('phone')} placeholder="+91 98765 43210" required />
              </div>

              <div style={{ gridColumn: 'span 2', marginTop: 8 }}>
                <button className="btn-blk" style={{ minHeight: 48, width: '100%', justifyContent: 'center' }} onClick={() => { if (!shipping_info.fullName || !shipping_info.email || !shipping_info.line1 || !shipping_info.city || !shipping_info.pincode) { toast.error('Please fill all required fields'); return; } setStep(1); }}>Continue to Payment →</button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="form-grid">
              <div className="field" style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A6A72', marginBottom: 6 }}>Card Number</label>
                <input className="checkout-input" value={card.number} onChange={set(setCard)('number')} placeholder="4242 4242 4242 4242" maxLength={19} />
              </div>
              <div className="field" style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A6A72', marginBottom: 6 }}>Cardholder Name</label>
                <input className="checkout-input" value={card.name} onChange={set(setCard)('name')} placeholder="Zara Kapoor" />
              </div>
              <Field label="Expiry Date" value={card.expiry} onChange={set(setCard)('expiry')} placeholder="MM / YY" />
              <Field label="CVV" value={card.cvv} onChange={set(setCard)('cvv')} placeholder="•••" maxLength={4} type="password" />
              
              <div style={{ gridColumn: 'span 2', marginTop: 8 }}>
                <div style={{ display: 'flex', gap: 6, marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                  {['VISA', 'MASTERCARD', 'UPI', 'PAYTM', 'GPAY'].map(b => (
                    <span key={b} style={{ background: '#FDFBF9', border: '1.5px solid #1A1218', padding: '4px 10px', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.08em', borderRadius: 4 }}>{b}</span>
                  ))}
                </div>
                <div className="checkout-btn-group">
                  <button className="btn-ghost" onClick={() => setStep(0)}>← Shipping</button>
                  <button className="btn-blk" onClick={() => setStep(2)}>Review Order →</button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              {items.map(i => (
                <div key={`${i._id}-${i.size}`} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 0', borderBottom: '1px solid rgba(26,18,24,0.1)' }}>
                  <span style={{ fontSize: '2rem', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F0E4DC', border: '1px solid rgba(26,18,24,0.1)', borderRadius: 6 }}>{i.emoji || '✨'}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 700, fontSize: '0.9rem', margin: 0 }}>{i.name}</p>
                    <p style={{ fontSize: '0.75rem', color: '#7A6A72', margin: '4px 0 0' }}>{i.size} · Qty {i.qty}</p>
                  </div>
                  <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>₹{(i.price * i.qty).toLocaleString('en-IN')}</p>
                </div>
              ))}
              <div className="checkout-btn-group" style={{ marginTop: '2rem' }}>
                <button className="btn-ghost" onClick={() => setStep(1)}>← Payment</button>
                <button className="btn-blk" onClick={placeOrder} disabled={loading} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {loading ? <><span className="spinner" style={{ borderTopColor: '#fff', width: 16, height: 16 }} /> Placing...</> : 'Place Order ✦'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Order Summary */}
        <aside className="summary-panel">
          <h3 className="summary-header">ORDER SUMMARY</h3>
          {items.map(i => (
            <div key={`${i._id}-${i.size}`} className="summary-item-row">
              <span style={{ flex: 1 }}>{i.name} ×{i.qty} ({i.size})</span>
              <span style={{ color: '#1A1218', fontWeight: 600, whiteSpace: 'nowrap' }}>₹{(i.price * i.qty).toLocaleString('en-IN')}</span>
            </div>
          ))}
          <hr style={{ border: 'none', borderTop: '1px solid rgba(26,18,24,0.12)', margin: '1rem 0' }} />
          <div className="summary-item-row">
            <span>Shipping</span>
            <span style={{ color: shipping === 0 ? '#C4705A' : '#1A1218', fontWeight: 600 }}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
          </div>
          <div className="summary-item-row">
            <span>GST (18%)</span>
            <span>₹{tax.toLocaleString('en-IN')}</span>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid rgba(26,18,24,0.12)', margin: '1rem 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, alignItems: 'baseline' }}>
            <span>Total</span>
            <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: '1.6rem', color: '#1A1218', letterSpacing: '0.02em' }}>₹{total.toLocaleString('en-IN')}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}