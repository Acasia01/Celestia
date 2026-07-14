import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';

export function OrderSuccessPage() {
  const [params] = useSearchParams();
  const orderNumber = params.get('orderNumber');

  return (
    <div className="success-page-container">
      <style>{`
        .success-page-container {
          max-width: 600px;
          margin: 0 auto;
          text-align: center;
          padding: clamp(3rem, 10vh, 6rem) 1.5rem;
        }

        .success-emoji {
          font-size: 5rem;
          margin-bottom: 1.5rem;
        }

        .success-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(2.5rem, 6vw, 4rem);
          letter-spacing: 0.04em;
          margin-bottom: 0.8rem;
          color: #1A1218;
        }

        .order-number-tag {
          font-size: 0.95rem;
          font-weight: 700;
          color: #C4705A;
          margin-bottom: 1rem;
          letter-spacing: 0.05em;
        }

        .success-desc {
          font-size: 0.9rem;
          color: #7A6A72;
          line-height: 1.8;
          margin-bottom: 2.5rem;
        }

        .success-btn-group {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .success-btn-group a {
          min-height: 48px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: 1;
          min-width: 160px;
        }

        @media (max-width: 480px) {
          .success-btn-group {
            flex-direction: column;
          }
          
          .success-btn-group a {
            width: 100%;
            flex: unset;
          }
        }
      `}</style>

      <div className="success-emoji">🛍️</div>
      <h1 className="success-title">ORDER PLACED</h1>
      
      {orderNumber && (
        <p className="order-number-tag">Order #{orderNumber}</p>
      )}
      
      <p className="success-desc">
        Your celestial drops are on their way.<br />
        We'll email you when your order ships.
      </p>

      <div className="success-btn-group">
        <Link to="/orders" className="btn-blk">View Orders</Link>
        <Link to="/shop" className="btn-ghost">Keep Shopping</Link>
      </div>
    </div>
  );
}

export default OrderSuccessPage;