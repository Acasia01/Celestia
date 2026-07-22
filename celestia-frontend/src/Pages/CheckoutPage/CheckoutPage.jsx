import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../Context/CartContext';
import { useAuth } from '../../Context/AuthContext';
import api from '../../Services/api';
import toast from 'react-hot-toast';

const STEPS = ['Shipping', 'Payment', 'Review'];

const Field = ({ label, ...props }) => (
  <div className="field">
    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#4B5563', marginBottom: 6 }}>{label}</label>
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
          background-color: #f3f4f6;
          min-height: 100vh;
          padding: clamp(1.5rem, 4vw, 3rem) 1.5rem;
          display: flex;
          justify-content: center;
        }

        .checkout-wrapper {
          background: #ffffff;
          border-radius: 24px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
          width: 100%;
          max-width: 1100px;
          padding: clamp(1.5rem, 4vw, 3rem);
        }

        .checkout-title {
          font-family: 'DM Sans', sans-serif;
          font-size: 1.8rem;
          font-weight: 600;
          color: #F27A1A;
          margin-bottom: 0.5rem;
        }
        
        .checkout-subtitle {
          font-family: 'DM Sans', sans-serif;
          color: #6B7280;
          font-size: 0.9rem;
          margin-bottom: 2rem;
        }

        /* Responsive Steps Container */
        .step-bar {
          display: flex;
          margin-bottom: 2.5rem;
          overflow: hidden;
          gap: 1rem;
        }

        .step-item {
          flex: 1;
          padding: 0.85rem 1rem;
          font-size: 0.8rem;
          font-weight: 600;
          text-align: center;
          border-radius: 8px;
          transition: all 0.2s ease;
        }

        /* 2-Column Grid Layout */
        .checkout-grid {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 4rem;
          align-items: start;
        }

        /* Inputs & Form styling */
        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          column-gap: 1.5rem;
          row-gap: 1.5rem;
        }

        .field .checkout-input {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.95rem;
          border: 1px solid #878c93ff;
          border-radius: 8px;
          background: #FFFFFF;
          color: #111827;
          padding: 0.8rem 1rem;
          width: 100%;
          transition: all 0.2s ease;
          box-sizing: border-box;
          height: 48px;
        }
        
        .field .checkout-input::placeholder {
          color: #9CA3AF;
        }

        .field .checkout-input:focus {
          outline: none;
          border-color: #F27A1A;
          box-shadow: 0 0 0 3px rgba(242, 122, 26, 0.1);
        }

        /* Summary Panel */
        .summary-header {
          font-family: 'DM Sans', sans-serif;
          font-size: 1.2rem;
          font-weight: 600;
          margin-bottom: 1rem;
          color: #111827;
        }
        
        .summary-panel-inner {
          background: #F3F4F6;
          border-radius: 16px;
          padding: 1.5rem;
          border: 1px solid rgba(0, 0, 0, 0.05);
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.4);
        }

        .summary-item-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
          color: #4B5563;
          margin-bottom: 0.75rem;
          gap: 0.5rem;
        }
        
        .summary-item-row.bold {
          color: #111827;
          font-weight: 700;
          font-size: 1rem;
          margin-top: 1rem;
        }

        .btn-orange {
          background: #F27A1A;
          color: #ffffff;
          border: none;
          border-radius: 9999px;
          font-weight: 600;
          font-size: 1.1rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s;
        }
        .btn-orange:hover {
          background: #E0690C;
        }
        .btn-orange:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .checkout-btn-group {
          display: flex;
          gap: 1rem;
          margin-top: 1.5rem;
          flex-wrap: wrap;
        }

        .checkout-btn-group button {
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
            grid-template-columns: 1fr;
            gap: 3rem;
          }
          .checkout-wrapper {
            padding: 1.5rem;
            border-radius: 16px;
          }
        }

        @media (max-width: 480px) {
          .form-grid {
            grid-template-columns: 1fr;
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

      <div className="checkout-wrapper">
        <h1 className="checkout-title">Checkout</h1>
        <p className="checkout-subtitle">enter your details to complete the order</p>

        {/* Step Progress Bar */}
        <div className="step-bar">
          {STEPS.map((s, i) => {
            const isPast = i < step;
            const isActive = i === step;
            return (
              <div
                key={s}
                onClick={() => setStep(i)}
                className="step-item"
                style={{
                  cursor: 'pointer',
                  background: isActive ? '#F27A1A' : isPast ? '#F3F4F6' : '#F9FAFB',
                  color: isActive ? '#FFFFFF' : isPast ? '#4B5563' : '#9CA3AF',
                  border: isPast || isActive ? 'none' : '1px solid #E5E7EB'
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
                <Field label="Full Name" value={shipping_info.fullName} onChange={set(setShippingInfo)('fullName')} placeholder="John Smith" required />
                <Field label="Email" type="email" value={shipping_info.email} onChange={set(setShippingInfo)('email')} required />

                <div className="field" style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#4B5563', marginBottom: 6 }}>Address Line 1</label>
                  <input className="checkout-input" value={shipping_info.line1} onChange={set(setShippingInfo)('line1')} required />
                </div>

                <div className="field" style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#4B5563', marginBottom: 6 }}>Address Line 2 (optional)</label>
                  <input className="checkout-input" value={shipping_info.line2} onChange={set(setShippingInfo)('line2')} />
                </div>

                <Field label="City" value={shipping_info.city} onChange={set(setShippingInfo)('city')} required />
                <Field label="Pincode" value={shipping_info.pincode} onChange={set(setShippingInfo)('pincode')} required />

                <div className="field" style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#4B5563', marginBottom: 6 }}>Phone</label>
                  <input className="checkout-input" value={shipping_info.phone} onChange={set(setShippingInfo)('phone')} required />
                </div>

                <div style={{ gridColumn: 'span 2', marginTop: '1rem' }}>
                  <button type="button" className="btn-orange" style={{ height: 56, width: '100%' }} onClick={() => setStep(1)}>Continue to Payment</button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="form-grid">
                <div className="field" style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#4B5563', marginBottom: 6 }}>Card Holder Name</label>
                  <input className="checkout-input" value={card.name} onChange={set(setCard)('name')} placeholder="John Smith" />
                </div>
                <div className="field" style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#4B5563', marginBottom: 6 }}>Card Number</label>
                  <input className="checkout-input" value={card.number} onChange={set(setCard)('number')} placeholder="XXXX XXXX XXXX XXXX" maxLength={19} />
                </div>
                <Field label="Expire Date" value={card.expiry} onChange={set(setCard)('expiry')} placeholder="XX/XX" />
                <Field label="CVV" value={card.cvv} onChange={set(setCard)('cvv')} placeholder="XXX" maxLength={4} type="password" />

                <div style={{ gridColumn: 'span 2', marginTop: '1rem' }}>
                  <div className="checkout-btn-group">
                    <button type="button" className="btn-ghost" style={{ minHeight: 56, fontSize: '1.1rem', borderRadius: 9999, color: '#4B5563', border: '1px solid #D1D5DB' }} onClick={() => setStep(0)}>Back</button>
                    <button type="button" className="btn-orange" style={{ minHeight: 56, flex: 2 }} onClick={() => setStep(2)}>Review Order</button>
                  </div>
                  <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#6B7280', marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <svg width="12" height="14" viewBox="0 0 12 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.5 5V4C9.5 2.067 7.933 0.5 6 0.5C4.067 0.5 2.5 2.067 2.5 4V5H1.5C0.947 5 0.5 5.447 0.5 6V12.5C0.5 13.053 0.947 13.5 1.5 13.5H10.5C11.053 13.5 11.5 13.053 11.5 12.5V6C11.5 5.447 11.053 5 10.5 5H9.5ZM3.5 4C3.5 2.619 4.619 1.5 6 1.5C7.381 1.5 8.5 2.619 8.5 4V5H3.5V4ZM6 10.5C5.447 10.5 5 10.053 5 9.5C5 8.947 5.447 8.5 6 8.5C6.553 8.5 7 8.947 7 9.5C7 10.053 6.553 10.5 6 10.5Z" fill="#6B7280" /></svg>
                    Your credit card information is encrypted
                  </p>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                {items.map(i => (
                  <div key={`${i._id}-${i.size}`} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 0', borderBottom: '1px solid #E5E7EB' }}>
                    <span style={{ fontSize: '2rem', width: 50, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F3F4F6', borderRadius: 8 }}>{i.emoji || '✨'}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.95rem', margin: 0, color: '#111827' }}>{i.name}</p>
                      <p style={{ fontSize: '0.8rem', color: '#6B7280', margin: '4px 0 0' }}>{i.size} · Qty {i.qty}</p>
                    </div>
                    <p style={{ fontWeight: 600, fontSize: '0.95rem', color: '#111827' }}>₹{(i.price * i.qty).toLocaleString('en-IN')}</p>
                  </div>
                ))}
                <div className="checkout-btn-group" style={{ marginTop: '2rem' }}>
                  <button type="button" className="btn-ghost" style={{ minHeight: 56, fontSize: '1.1rem', borderRadius: 9999, color: '#4B5563', border: '1px solid #D1D5DB' }} onClick={() => setStep(1)}>Back</button>
                  <button type="button" className="btn-orange" onClick={placeOrder} disabled={loading} style={{ minHeight: 56, flex: 2 }}>
                    {loading ? <><span className="spinner" style={{ borderTopColor: '#fff', width: 16, height: 16, marginRight: 8 }} /> Placing...</> : 'Pay'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Order Summary */}
          <aside className="summary-panel">
            <h3 className="summary-header">Order Summary</h3>
            <div className="summary-panel-inner">
              <div className="summary-item-row">
                <span>Subtotal</span>
                <span style={{ color: '#111827', fontWeight: 500 }}>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-item-row">
                <span>Shipping</span>
                <span style={{ color: '#111827', fontWeight: 500 }}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
              </div>
              <div className="summary-item-row">
                <span>Tax</span>
                <span style={{ color: '#111827', fontWeight: 500 }}>₹{tax.toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-item-row bold">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {shipping_info.fullName && (
              <div style={{ marginTop: '2rem' }}>
                <h3 className="summary-header">Shipping Info</h3>
                <div className="summary-panel-inner" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.9rem', color: '#4B5563' }}>
                  <p style={{ margin: 0 }}>{shipping_info.line1}, {shipping_info.pincode}, {shipping_info.city}</p>
                  <p style={{ margin: 0 }}>{shipping_info.email}</p>
                  <p style={{ margin: 0 }}>{shipping_info.phone}</p>
                </div>
              </div>
            )}

            <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
              <Link to="/cart" style={{ color: '#0EA5E9', textDecoration: 'none', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                ← Back to cart
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}