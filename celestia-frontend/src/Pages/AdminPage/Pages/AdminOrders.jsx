import { useState, useEffect } from "react";
import api from "../../../Services/api";
import { ORDER_STATUSES } from "../Constants/OrderStatuses";
import toast from "react-hot-toast";
import Spinner from "../Components/Spinner";
import Badge from "../Components/Badge";
import { fmt } from "../Utils/formatCurrently";

function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const q = statusFilter ? `?status=${statusFilter}` : '';
        const { data } = await api.get(`/orders${q}`);
        setOrders(data.orders);
      } catch {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [statusFilter]);

  const refreshOrders = async () => {
    try {
      const q = statusFilter ? `?status=${statusFilter}` : '';
      const { data } = await api.get(`/orders${q}`);
      setOrders(data.orders);
    } catch {
      toast.error('Failed to load orders');
    }
  };

  const updateStatus = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      toast.success(`Marked as ${status}`);
      refreshOrders();
    } catch {
      toast.error('Update failed');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="admin-orders-tab">
      <style>{`
        .admin-orders-tab {
          width: 100%;
        }

        .filter-buttons-wrap {
          display: flex;
          gap: 8px;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }

        .btn-filter-status {
          padding: 6px 16px;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          background: #fff;
          color: #64748b;
          font-weight: 600;
          cursor: pointer;
          font-size: 12px;
          text-transform: capitalize;
          transition: all 0.15s;
        }

        .btn-filter-status.active {
          border-color: #2563eb;
          background: #2563eb;
          color: #fff;
        }

        .orders-cards-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .order-row-card {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px 0 rgba(0,0,0,0.05);
        }

        .order-row-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1.25rem;
          cursor: pointer;
          flex-wrap: wrap;
          gap: 12px;
          user-select: none;
          transition: background 0.15s;
        }

        .order-row-header:hover {
          background: #f8fafc;
        }

        .order-row-meta {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .order-expanded-details {
          padding: 1.25rem;
          border-top: 1px solid #f1f5f9;
          background: #fafafa;
        }

        .expanded-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .expanded-section-title {
          margin: 0 0 10px 0;
          font-size: 11px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 4px;
        }

        .status-actions-row {
          margin-top: 1.5rem;
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          background: #ffffff;
          padding: 12px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
        }

        .status-actions-title {
          font-size: 11px;
          font-weight: 700;
          color: #64748b;
          letter-spacing: 0.05em;
        }

        .btn-status-update {
          padding: 6px 14px;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #334155;
          font-weight: 600;
          cursor: pointer;
          font-size: 12px;
          text-transform: capitalize;
          transition: all 0.15s;
        }

        .btn-status-update:hover {
          background: #f1f5f9;
          border-color: #cbd5e1;
        }

        @media (max-width: 768px) {
          .order-row-header {
            flex-direction: column;
            align-items: stretch;
          }

          .order-row-meta {
            justify-content: space-between;
            width: 100%;
          }

          .expanded-grid {
            grid-template-columns: 1fr; /* stack details vertically on mobile */
            gap: 1.5rem;
          }

          .status-actions-row {
            flex-direction: column;
            align-items: stretch;
            gap: 8px;
          }

          .status-actions-title {
            text-align: center;
            margin-bottom: 4px;
          }
          
          .btn-status-update {
            width: 100%;
            padding: 8px 0;
            display: flex;
            align-items: center;
            justify-content: center;
          }
        }
      `}</style>

      {/* Filter buttons */}
      <div className="filter-buttons-wrap">
        {['', ...ORDER_STATUSES].map(s => (
          <button 
            key={s} 
            onClick={() => setStatusFilter(s)}
            className={`btn-filter-status ${statusFilter === s ? 'active' : ''}`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : (
        <div className="orders-cards-list">
          {orders.map(o => (
            <div key={o._id} className="order-row-card">
              <div 
                onClick={() => setExpanded(expanded === o._id ? null : o._id)}
                className="order-row-header"
              >
                <div className="order-row-meta">
                  <span style={{ fontWeight: 700, fontSize: 13, color: '#1e293b' }}>{o.orderNumber}</span>
                  <span style={{ fontSize: 12, color: '#64748b' }}>{o.user?.name || o.guestEmail || 'Guest'}</span>
                  <Badge status={o.status} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, justifyContent: 'space-between', width: 'auto' }}>
                  <span style={{ fontWeight: 700, color: '#0f172a', fontSize: 14 }}>{fmt(o.totalPrice)}</span>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>{expanded === o._id ? '▲' : '▼'}</span>
                </div>
              </div>

              {expanded === o._id && (
                <div className="order-expanded-details">
                  <div className="expanded-grid">
                    {/* Items */}
                    <div>
                      <h4 className="expanded-section-title">Items</h4>
                      {o.items.map((item, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                          <span>{item.emoji} {item.name} ({item.size}) ×{item.qty}</span>
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>{fmt(item.price * item.qty)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Shipping Address */}
                    <div>
                      <h4 className="expanded-section-title">Shipping Destination</h4>
                      <p style={{ margin: 0, fontSize: 13, color: '#334155', lineHeight: 1.6 }}>
                        <strong>{o.shipping?.fullName}</strong><br />
                        {o.shipping?.line1}, {o.shipping?.city}<br />
                        Pincode: {o.shipping?.pincode} · Tel: {o.shipping?.phone}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="status-actions-row">
                    <span className="status-actions-title">UPDATE STATUS:</span>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', width: '100%' }}>
                      {ORDER_STATUSES.filter(s => s !== o.status).map(s => (
                        <button 
                          key={s} 
                          onClick={() => updateStatus(o._id, s)} 
                          disabled={updating === o._id}
                          className="btn-status-update"
                          style={{ opacity: updating === o._id ? 0.5 : 1 }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
          {orders.length === 0 && <p style={{ textAlign: 'center', color: '#64748b', padding: '3rem' }}>No orders found.</p>}
        </div>
      )}
    </div>
  );
}

export default OrdersTab;