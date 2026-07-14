import { useState, useEffect } from "react";
import api from "../../../Services/api";
import toast from "react-hot-toast";
import { fmt } from "../Utils/formatCurrently";
import Spinner from "../Components/Spinner";
import ImageUploader from "../Components/ImageUploader";
import { SIZES } from "../Constants/sizes";

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const EMPTY_PRODUCT = { 
  name: '',
  slug: '',
  description: '',
  brand: '',
  category: 'Clothing',
  price: '',
  comparePrice: '',
  emoji: '✨', tags: '',
  isFeatured: false,
  isNewArrival: false,
  images: [],
  variants: []
};

function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchProductsAndCategories = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get('/products?limit=100'),
          api.get('/categories')
        ]);
        setProducts(prodRes.data.products);
        setCategories(catRes.data);
      } catch {
        toast.error('Failed to load products or categories');
      } finally {
        setLoading(false);
      }
    };
    fetchProductsAndCategories();
  }, []);

  const refreshProducts = async () => {
    try {
      const { data } = await api.get('/products?limit=100');
      setProducts(data.products);
    } catch {
      toast.error('Failed to load products');
    }
  };

  const openAdd = () => { setForm(EMPTY_PRODUCT); setModal('add'); };
  const openEdit = (p) => {
    setForm({ 
      ...p, 
      tags: p.tags?.join(', ') || '', 
      price: p.price, 
      comparePrice: p.comparePrice || '', 
      images: p.images || [], 
      variants: p.variants || [] 
    });
    setModal(p);
  };

  const addVariant = () => setForm(f => ({ ...f, variants: [...f.variants, { size: 'M', stock: 0 }] }));
  const removeVariant = (i) => setForm(f => ({ ...f, variants: f.variants.filter((_, idx) => idx !== i) }));
  const updateVariant = (i, key, val) => setForm(f => {
    const variants = [...f.variants];
    variants[i] = { ...variants[i], [key]: key === 'stock' ? Number(val) : val };
    return { ...f, variants };
  });

  const save = async () => {
    setSaving(true);
    try {
      let categoryId = form.category;
      if (typeof form.category === 'object' && form.category?._id) {
        categoryId = form.category._id;
      } else if (typeof form.category === 'string') {
        const matchedCat = categories.find(c => c.name === form.category || c._id === form.category);
        categoryId = matchedCat ? matchedCat._id : form.category;
      }

      const payload = {
        ...form,
        category: categoryId,
        price: Number(form.price),
        comparePrice: form.comparePrice ? Number(form.comparePrice) : undefined,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        images: form.images || [],
        variants: form.variants || [],
      };
      
      if (modal === 'add') { 
        await api.post('/products', payload); 
        toast.success('Product created ✦'); 
      } else { 
        await api.patch(`/products/${modal._id}`, payload); 
        toast.success('Product updated ✦'); 
      }
      setModal(null);
      await refreshProducts();
    } catch (e) { 
      toast.error(e.response?.data?.message || 'Save failed'); 
    } finally { 
      setSaving(false); 
    }
  };

  const deactivate = async (id) => {
    if (!confirm('Deactivate this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deactivated');
      await refreshProducts();
    } catch {
      toast.error('Failed to deactivate product');
    }
  };

  const filtered = products.filter(p => {
    const catName = typeof p.category === 'object' ? p.category?.name : p.category;
    return p.name.toLowerCase().includes(search.toLowerCase()) || (catName || '').toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="admin-products-tab">
      <style>{`
        .admin-products-tab {
          width: 100%;
        }

        .products-top-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .search-bar-input {
          flex: 1;
          min-width: 240px;
          padding: 0.65rem 1rem;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
          outline: none;
          background: #fff;
          font-family: inherit;
        }

        .search-bar-input:focus {
          border-color: #2563eb;
        }

        .btn-add-product {
          background: #F39C12;
          color: #fff;
          border: none;
          padding: 0.65rem 1.4rem;
          border-radius: 8px;
          fontWeight: 700;
          cursor: pointer;
          fontSize: 13px;
          transition: all 0.15s;
          display: inline-flex;
          align-items: center;
          height: 40px;
        }

        .btn-add-product:hover {
          background: #e08e0b;
        }

        /* Products Table */
        .products-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .products-table th {
          padding: 12px 14px;
          text-align: left;
          font-weight: 700;
          color: #64748b;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          white-space: nowrap;
          border-bottom: 1px solid #e2e8f0;
          background: #f8fafc;
        }

        .products-table td {
          padding: 12px 14px;
          border-bottom: 1px solid #e2e8f0;
          vertical-align: middle;
        }

        .products-table tr:hover {
          background-color: #f8fafc;
        }

        /* Modal Layout */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(26, 18, 24, 0.65);
          z-index: 900;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }

        .modal-body {
          background: #FDFBF9;
          border-radius: 14px;
          padding: 2rem;
          width: 100%;
          max-width: 650px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 10px 25px rgba(0,0,0,0.2);
          border: 1px solid #e2e8f0;
        }

        .form-grid-responsive {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.25rem;
        }

        .form-input-control {
          width: 100%;
          padding: 0.65rem 0.9rem;
          border: 1.5px solid #EDE8E3;
          border-radius: 8px;
          font-size: 14px;
          outline: none;
          background: #fff;
          box-sizing: border-box;
          font-family: inherit;
        }

        .form-input-control:focus {
          border-color: #2563eb;
        }

        .modal-actions-btn-group {
          display: flex;
          gap: 0.75rem;
          margin-top: 1.5rem;
          justify-content: flex-end;
          flex-wrap: wrap;
        }

        /* Responsive Breakpoints */
        @media (max-width: 768px) {
          .products-top-row {
            flex-direction: column;
            align-items: stretch;
          }

          .btn-add-product {
            justify-content: center;
            width: 100%;
          }

          /* Convert product table into cards on mobile */
          .products-table, .products-table thead, .products-table tbody, .products-table tr, .products-table td {
            display: block;
            width: 100%;
          }

          .products-table thead {
            display: none; /* Hide desktop columns on mobile */
          }

          .products-table tr {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 1rem;
            margin-bottom: 1rem;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
          }

          .products-table td {
            border-bottom: none;
            padding: 6px 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .products-table td::before {
            content: attr(data-label);
            font-weight: 700;
            color: #64748b;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          
          .products-table td:first-child {
            padding-bottom: 12px;
            border-bottom: 1px solid #f1f5f9;
            margin-bottom: 8px;
            display: block; /* keep standard product display flow */
          }

          .products-table td:first-child::before {
            display: none;
          }

          .products-table td:last-child {
            border-top: 1px solid #f1f5f9;
            margin-top: 8px;
            padding-top: 12px;
          }
        }

        @media (max-width: 580px) {
          .form-grid-responsive {
            grid-template-columns: 1fr; /* stack form fields vertically on mobile */
            gap: 1rem;
          }

          .form-grid-responsive > div {
            grid-column: span 1 !important;
          }

          .modal-body {
            padding: 1.5rem 1.2rem;
          }

          .modal-actions-btn-group {
            flex-direction: column-reverse;
          }

          .modal-actions-btn-group button {
            width: 100%;
            padding: 0.75rem 0;
          }
        }
      `}</style>

      {/* Top search & Add product */}
      <div className="products-top-row">
        <input 
          placeholder="Search products by name or category…" 
          value={search} 
          onChange={e => setSearch(e.target.value)}
          className="search-bar-input" 
        />
        <button onClick={openAdd} className="btn-add-product">
          + Add Product
        </button>
      </div>

      {loading ? <Spinner /> : (
        <div style={{ overflowX: 'auto' }}>
          <table className="products-table">
            <thead>
              <tr>
                {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr key={p._id} style={{ background: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td data-label="Product">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {p.images?.[0] ? (
                        <img 
                          src={p.images[0].startsWith('http') ? p.images[0] : `${API_BASE}${p.images[0]}`} 
                          alt={p.name}
                          style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 6, border: '1px solid #e2e8f0', flexShrink: 0 }}
                          onError={e => { e.target.style.display = 'none'; }} 
                        />
                      ) : (
                        <div style={{ width: 44, height: 44, borderRadius: 6, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0, border: '1px solid #e2e8f0' }}>
                          {p.emoji}
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600, color: '#1e293b' }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{p.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td data-label="Category" style={{ color: '#475569' }}>
                    {typeof p.category === 'object' ? p.category?.name : p.category}
                  </td>
                  <td data-label="Price" style={{ fontWeight: 700, color: '#0f172a' }}>{fmt(p.price)}</td>
                  <td data-label="Stock" style={{ color: '#475569', fontSize: 12 }}>
                    {p.variants?.length > 0
                      ? p.variants.map(v => `${v.size}:${v.stock}`).join(', ')
                      : <span style={{ color: '#d97706', fontWeight: 600 }}>No variants</span>}
                  </td>
                  <td data-label="Status">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      {p.isNewArrival && <span style={{ background: '#ECFDF5', color: '#059669', padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700 }}>NEW</span>}
                      {p.isFeatured && <span style={{ background: '#FFF7ED', color: '#EA580C', padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700 }}>FEATURED</span>}
                      {!p.isActive && <span style={{ background: '#FEF2F2', color: '#B91C1C', padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700 }}>INACTIVE</span>}
                    </div>
                  </td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                      <button onClick={() => openEdit(p)} style={{ background: '#eff6ff', color: '#2563eb', border: 'none', padding: '5px 12px', borderRadius: 6, fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>Edit</button>
                      <button onClick={() => deactivate(p._id)} style={{ background: '#FEF2F2', color: '#B91C1C', border: 'none', padding: '5px 12px', borderRadius: 6, fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p style={{ textAlign: 'center', color: '#9CA3AF', padding: '3rem' }}>No products found.</p>}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div onClick={e => e.target === e.currentTarget && setModal(null)} className="modal-overlay">
          <div className="modal-body">
            <h2 style={{ margin: '0 0 1.5rem', fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '0.06em', fontSize: '1.6rem' }}>
              {modal === 'add' ? 'NEW PRODUCT' : 'EDIT PRODUCT'}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {/* Image Uploader */}
              <ImageUploader images={form.images || []} onChange={(imgs) => setForm(f => ({ ...f, images: imgs }))} />

              {/* Form Grid */}
              <div className="form-grid-responsive">
                {[
                  ['name', 'Product Name', 'text', '2'], 
                  ['slug', 'Slug (URL-safe)', 'text', '2'],
                  ['brand', 'Brand', 'text', '1'], 
                  ['emoji', 'Emoji', 'text', '1'],
                  ['price', 'Price (₹)', 'number', '1'], 
                  ['comparePrice', 'Compare Price (₹)', 'number', '1'],
                  ['tags', 'Tags (comma separated)', 'text', '2']
                ].map(([key, label, type, span]) => (
                  <div key={key} style={{ gridColumn: `span ${span}` }}>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{label}</label>
                    <input 
                      type={type} 
                      value={form[key] || ''} 
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      className="form-input-control" 
                    />
                  </div>
                ))}

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Category</label>
                  <select 
                    value={typeof form.category === 'object' ? form.category?._id : form.category} 
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="form-input-control"
                  >
                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Description</label>
                  <textarea 
                    value={form.description || ''} 
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))} 
                    rows={3}
                    className="form-input-control" 
                    style={{ resize: 'vertical', minHeight: '80px' }} 
                  />
                </div>

                <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                  {[
                    ['isFeatured', 'Featured'], 
                    ['isNewArrival', 'New Arrival']
                  ].map(([k, l]) => (
                    <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600, color: '#1A1218' }}>
                      <input 
                        type="checkbox" 
                        checked={!!form[k]} 
                        onChange={e => setForm(f => ({ ...f, [k]: e.target.checked }))} 
                        style={{ width: 16, height: 16 }} 
                      />
                      {l}
                    </label>
                  ))}
                </div>
              </div>

              {/* Variants / Stock */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Sizes & Stock</label>
                  <button onClick={addVariant} style={{ background: '#EDE8E3', color: '#1A1218', border: 'none', padding: '6px 14px', borderRadius: 6, fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>+ Add Size</button>
                </div>
                {form.variants?.length === 0 && (
                  <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0 }}>No sizes added yet. Click "+ Add Size" to add stock.</p>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {form.variants?.map((v, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <select 
                        value={v.size} 
                        onChange={e => updateVariant(i, 'size', e.target.value)}
                        className="form-input-control" 
                        style={{ flex: 1, padding: '0.5rem' }}
                      >
                        {SIZES.map(s => <option key={s}>{s}</option>)}
                      </select>
                      <input 
                        type="number" 
                        min="0" 
                        value={v.stock} 
                        onChange={e => updateVariant(i, 'stock', e.target.value)}
                        placeholder="Stock"
                        className="form-input-control" 
                        style={{ width: 90, padding: '0.5rem' }} 
                      />
                      <button onClick={() => removeVariant(i)} style={{ background: '#FEF2F2', color: '#B91C1C', border: 'none', width: 34, height: 34, borderRadius: 6, fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>×</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-actions-btn-group">
              <button onClick={() => setModal(null)} style={{ background: '#EDE8E3', color: '#1A1218', border: 'none', padding: '0.65rem 1.4rem', borderRadius: 8, fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
              <button onClick={save} disabled={saving} style={{ background: '#1A1218', color: '#FDFBF9', border: 'none', padding: '0.65rem 1.6rem', borderRadius: 8, fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>
                {saving ? 'Saving…' : 'Save Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductsTab;