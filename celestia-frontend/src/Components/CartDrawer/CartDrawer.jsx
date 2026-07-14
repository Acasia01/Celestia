import { useNavigate } from 'react-router-dom';
import { useCart } from '../../Context/CartContext';
import { useAuth } from '../../Context/AuthContext';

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
      {open && <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 299, background: 'rgba(26,18,24,0.4)' }} />}
      <div style={{
        position: 'fixed', top: 0, right: 0, width: 380, maxWidth: '100vw', height: '100vh',
        background: '#FDFBF9', zIndex: 300, display: 'flex', flexDirection: 'column',
        borderLeft: '1.5px solid #1A1218', transform: open ? 'translateX(0)' : 'translateX(110%)',
        transition: 'transform .3s cubic-bezier(.4,0,.2,1)',
      }}>
        {/* Header */}
        <div style={{ padding: '1.2rem 1.5rem', borderBottom: '1.5px solid #1A1218', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: '1.6rem', letterSpacing: '0.05em' }}>
            YOUR BAG ({itemCount})
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', color: '#7A6A72', fontWeight: 700 }}>✕</button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.5rem' }}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
              <div style={{ fontSize: '3rem', opacity: 0.3, marginBottom: '0.8rem' }}>🛍️</div>
              <p style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: '1.4rem', letterSpacing: '0.05em', color: '#7A6A72' }}>YOUR BAG IS EMPTY</p>
              <p style={{ fontSize: '0.75rem', color: '#7A6A72', marginTop: 6 }}>Time to fill it up ✦</p>
            </div>
          ) : items.map((item) => (
            <div key={`${item._id}-${item.size}`} style={{ display: 'grid', gridTemplateColumns: '64px 1fr auto', gap: '0.9rem', padding: '0.9rem 0', borderBottom: '1px solid rgba(26,18,24,0.1)', alignItems: 'start' }}>
              <div style={{ aspectRatio: '1', background: '#F0E4DC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', border: '1px solid rgba(26,18,24,0.1)' }}>{item.emoji || '✨'}</div>
              <div>
                <p style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: 2 }}>{item.name}</p>
                <p style={{ fontSize: '0.7rem', color: '#7A6A72', marginBottom: 6 }}>{item.size}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button onClick={() => updateQty(item._id, item.size, item.qty - 1)} style={{ width: 26, height: 26, border: '1.5px solid #1A1218', background: 'transparent', cursor: 'pointer', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, minWidth: 20, textAlign: 'center' }}>{item.qty}</span>
                  <button onClick={() => updateQty(item._id, item.size, item.qty + 1)} style={{ width: 26, height: 26, border: '1.5px solid #1A1218', background: 'transparent', cursor: 'pointer', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                </div>
                <button onClick={() => removeItem(item._id, item.size)} style={{ marginTop: 4, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#7A6A72' }}>Remove</button>
              </div>
              <p style={{ fontSize: '0.88rem', fontWeight: 700, whiteSpace: 'nowrap' }}>₹{(item.price * item.qty).toLocaleString('en-IN')}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ padding: '1.3rem 1.5rem', borderTop: '1.5px solid #1A1218' }}>
            <div style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#7A6A72' }}>
                <span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#7A6A72' }}>
                <span>Shipping</span><span style={{ color: shipping === 0 ? '#C4705A' : undefined }}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#7A6A72' }}>
                <span>GST (18%)</span><span>₹{tax.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginTop: 4 }}>
                <span>Total</span>
                <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: '1.4rem', letterSpacing: '0.03em' }}>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <button className="btn-blk" style={{ width: '100%', marginBottom: '0.7rem', justifyContent: 'center' }} onClick={handleCheckout}>Checkout →</button>
            <button className="btn-ghost" style={{ width: '100%', justifyContent: 'center' }} onClick={onClose}>Keep Shopping</button>
          </div>
        )}
      </div>
    </>
  );
}
