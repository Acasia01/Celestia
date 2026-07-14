import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../Services/api';

const STATUS_COLORS = { 
  pending: '#D4956A', 
  processing: '#1A1218', 
  shipped: '#7A6A72', 
  delivered: '#2E7D32', 
  cancelled: '#C4705A' 
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/orders/my')
      .then(r => { setOrders(r.data.orders); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
      <span className="spinner" />
    </div>
  );

  return (
    <div className="orders-page-container">
      <style>{`
        .orders-page-container {
          max-width: 800px;
          margin: 0 auto;
          padding: clamp(2rem, 5vw, 4rem) 1.5rem;
        }

        .orders-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(2rem, 5vw, 3rem);
          letter-spacing: 0.04em;
          margin-bottom: 2rem;
          color: #1A1218;
          border-bottom: 1.5px solid #1A1218;
          padding-bottom: 8px;
        }

        .order-card {
          border: 1.5px solid #1A1218;
          margin-bottom: 1.5rem;
          background: #FDFBF9;
          border-radius: 8px;
          overflow: hidden;
        }

        .order-header {
          background: #F7EEE8;
          padding: 1rem 1.25rem;
          border-bottom: 1.5px solid #1A1218;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }

        .order-meta-info {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .order-items-list {
          padding: 1rem 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .order-item-row {
          display: flex;
          align-items: center;
          gap: 1rem;
          font-size: 0.88rem;
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(26, 18, 24, 0.08);
        }

        .order-item-row:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .order-item-emoji {
          font-size: 1.8rem;
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #F0E4DC;
          border: 1px solid rgba(26, 18, 24, 0.1);
          border-radius: 6px;
          flex-shrink: 0;
        }

        @media (max-width: 480px) {
          .order-header {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .order-meta-info {
            width: 100%;
            justify-content: space-between;
          }

          .order-item-row {
            flex-wrap: wrap;
            gap: 8px;
          }

          .order-item-emoji {
            width: 32px;
            height: 32px;
            font-size: 1.3rem;
          }
        }
      `}</style>

      <h1 className="orders-title">MY ORDERS</h1>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 1.5rem', background: '#F7EEE8', border: '1.5px solid #1A1218', borderRadius: 8 }}>
          <p style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: '1.8rem', color: '#7A6A72', letterSpacing: '0.04em', margin: 0 }}>No orders yet</p>
          <button className="btn-blk" onClick={() => navigate('/shop')} style={{ marginTop: '1.5rem' }}>Start Shopping</button>
        </div>
      ) : (
        orders.map(o => (
          <div key={o._id} className="order-card">
            <div className="order-header">
              <div>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#7A6A72' }}>Order </span>
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>#{o.orderNumber}</span>
              </div>
              <div className="order-meta-info">
                <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: STATUS_COLORS[o.status] || '#1A1218' }}>● {o.status}</span>
                <span style={{ fontSize: '0.78rem', color: '#7A6A72' }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</span>
                <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: '1.25rem', color: '#1A1218', letterSpacing: '0.02em' }}>₹{o.totalPrice.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="order-items-list">
              {o.items.map((item, i) => (
                <div key={i} className="order-item-row">
                  <span className="order-item-emoji">{item.emoji || '✨'}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontWeight: 600 }}>{item.name}</p>
                    <p style={{ margin: '2px 0 0', fontSize: '0.72rem', color: '#7A6A72' }}>Size: {item.size} · Qty: {item.qty}</p>
                  </div>
                  <span style={{ fontWeight: 700 }}>₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}