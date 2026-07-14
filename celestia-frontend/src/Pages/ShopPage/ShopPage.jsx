import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../Services/api';
import ProductCard from '../../Components/ProductCard/ProductCard';
import { Search, Shirt, Gem, Glasses, ShoppingBag, Footprints, Sparkles, Droplet, ChevronDown } from 'lucide-react';

const CATEGORY_ICONS = {
  Clothing: <Shirt size={14} strokeWidth={1.5} />,
  Jewellery: <Gem size={14} strokeWidth={1.5} />,
  Accessories: <Glasses size={14} strokeWidth={1.5} />,
  Bags: <ShoppingBag size={14} strokeWidth={1.5} />,
  Footwear: <Footprints size={14} strokeWidth={1.5} />,
  Beauty: <Sparkles size={14} strokeWidth={1.5} />,
  Fragrance: <Droplet size={14} strokeWidth={1.5} />,
};

const CATS = ['All', 'Clothing', 'Jewellery', 'Accessories', 'Bags', 'Footwear', 'Beauty', 'Fragrance'];

export default function ShopPage() {
  const { category } = useParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const activeCat = category || 'All';
  const [sort, setSort] = useState('createdAt');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const handleCatClick = (cat) => {
    if (cat === 'All') {
      navigate('/shop');
    } else {
      navigate(`/shop/${encodeURIComponent(cat)}`);
    }
    setFilterDrawerOpen(false);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          sort,
          limit: 40,
        });

        if (activeCat !== 'All')
          params.set('category', activeCat);

        if (search)
          params.set('search', search);

        if (sort === 'price') {
          params.set('sort', 'price');
          params.set('order', 'asc');
        }

        if (sort === 'price-desc') {
          params.set('sort', 'price');
          params.set('order', 'desc');
        }

        const { data } = await api.get(`/products?${params}`);
        setProducts(data.products);
        setTotal(data.total);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [activeCat, sort, search]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setFilterDrawerOpen(false);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setSearch('');
    setSort('createdAt');
    navigate('/shop');
    setFilterDrawerOpen(false);
  };

  return (
    <div className="shop-page-container">
      <style>{`
        .shop-page-container {
          width: 100%;
          min-height: 100vh;
        }

        /* Header banner */
        .shop-header {
          background-image: url('/src/assets/shop_header_bg.png');
          background-repeat: repeat;
          background-size: 220px auto;
          background-position: center;
          border-bottom: 1.5px solid #1A1218;
          padding: 1.75rem 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
        }
        
        .shop-header-inner {
          max-width: 1280px;
          margin: 0 auto;
        }

        .shop-header-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(1.8rem, 4vw, 2.5rem);
          letter-spacing: 0.03em;
          line-height: 1;
          color: #1A1218;
          margin: 0;
        }

        /* Top Action Bar (Mobile only / helper controls) */
        .shop-top-actions {
          background: #FDFBF9;
          border-bottom: 1.5px solid #1A1218;
          padding: 0.8rem 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          max-width: 1280px;
          margin: 0 auto;
        }

        .mobile-filter-btn {
          display: none; /* Desktop only hidden */
          align-items: center;
          gap: 8px;
          background: transparent;
          border: 1.5px solid #1A1218;
          padding: 0.55rem 1.2rem;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          cursor: pointer;
        }

        .shop-meta-count {
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #7A6A72;
        }

        /* Page Layout */
        .shop-content-layout {
          max-width: 1400px;
          margin: 0 auto;
          padding: 2rem 1.5rem;
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 2.5rem;
          align-items: start;
        }

        /* Filter Sidebar */
        .shop-sidebar {
          position: sticky;
          top: 80px;
          display: flex;
          flex-direction: column;
          gap: 2rem;
          border: 1.5px solid #E5DFD9;
          border-radius: 16px;
          padding: 1.5rem;
          background: #FAF8F5;
        }

        .filter-section-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 1.25rem;
          letter-spacing: 0.05em;
          color: #1A1218;
          margin-bottom: 0.8rem;
          padding-bottom: 8px;
        }

        .filter-search-form {
          display: flex;
          border: 1.5px solid #E5DFD9;
          border-radius: 999px;
          background: #FFFFFF;
          padding: 4px;
          align-items: center;
        }

        .filter-search-input {
          flex: 1;
          border: none;
          background: transparent;
          padding: 0.5rem 0.8rem;
          font-size: 0.85rem;
          font-family: inherit;
          outline: none;
          color: #1A1218;
        }

        .filter-search-btn {
          background: #F39C12;
          color: white;
          border: none;
          border-radius: 50%;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          margin-right: 2px;
        }

        .filter-cat-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .filter-cat-btn {
          width: 100%;
          text-align: left;
          background: transparent;
          border: none;
          font-family: inherit;
          font-size: 0.85rem;
          font-weight: 500;
          color: #4A4046;
          padding: 8px 12px;
          cursor: pointer;
          border-radius: 6px;
          transition: all 0.15s;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .filter-cat-btn:hover {
          background: #F5EAE1;
          color: #1A1218;
        }
        
        .filter-cat-btn.active {
          background: #FFE8D6;
          color: #1A1218;
          font-weight: 700;
        }

        .sort-select-wrapper {
          position: relative;
          width: 100%;
        }

        .filter-sort-select {
          width: 100%;
          font-family: inherit;
          font-size: 0.85rem;
          font-weight: 500;
          border: 1.5px solid #E5DFD9;
          border-radius: 6px;
          background: #F4F1ED;
          padding: 0.7rem 2.5rem 0.7rem 0.8rem;
          color: #1A1218;
          outline: none;
          cursor: pointer;
          appearance: none;
        }

        .sort-select-icon {
          position: absolute;
          right: 0.8rem;
          top: 50%;
          transform: translateY(-50%);
          pointer-events: none;
          color: #1A1218;
        }

        /* Products Grid */
        .shop-products-container {
          flex: 1;
        }

        .shop-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr); /* Default 3 on desktop due to sidebar width */
          gap: 24px;
        }

        @media (min-width: 1440px) {
          .shop-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }

        /* Mobile Filter Drawer Overlay */
        .drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(26, 18, 24, 0.4);
          z-index: 499;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.3s ease;
        }

        .drawer-backdrop.open {
          opacity: 1;
          pointer-events: auto;
        }

        .drawer-container {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 320px;
          max-width: 85vw;
          background: #FDFBF9;
          border-left: 1.5px solid #1A1218;
          z-index: 500;
          display: flex;
          flex-direction: column;
          transform: translateX(110%);
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          padding: 2rem 1.5rem;
        }

        .drawer-container.open {
          transform: translateX(0);
        }

        .drawer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 2rem;
          padding-bottom: 0.8rem;
          border-bottom: 1.5px solid #1A1218;
        }

        .drawer-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 1.6rem;
          letter-spacing: 0.05em;
        }

        .drawer-close {
          background: none;
          border: none;
          font-size: 1.2rem;
          cursor: pointer;
          color: #7A6A72;
        }

        .drawer-body {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 2rem;
          padding-bottom: 1.5rem;
        }

        /* Tablet & Mobile Layout Shifts */
        @media (max-width: 1024px) {
          .shop-content-layout {
            grid-template-columns: 200px 1fr;
            gap: 1.5rem;
          }
          .shop-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
          }
        }

        @media (max-width: 768px) {
          .mobile-filter-btn {
            display: inline-flex;
          }
          
          .shop-content-layout {
            grid-template-columns: 1fr; /* hide sidebar, full width grid */
            padding: 1.5rem;
          }

          .shop-sidebar {
            display: none; /* hide desktop sidebar on mobile */
          }

          .shop-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 16px;
          }
        }
        
        @media (max-width: 480px) {
          .shop-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }
        }
      `}</style>

      {/* Header Banner */}
      <header className="shop-header">
        <div className="shop-header-inner">
          <h1 className="shop-header-title">
            {activeCat === 'All' ? 'ALL DROPS' : activeCat.toUpperCase()}
          </h1>
        </div>
      </header>

      {/* Top action / info bar */}
      <div className="shop-top-actions">
        <span className="shop-meta-count">{total} pieces</span>
        <button className="mobile-filter-btn" onClick={() => setFilterDrawerOpen(true)}>
          Filter & Sort ✦
        </button>
      </div>

      {/* Layout */}
      <div className="shop-content-layout">

        {/* Desktop Sidebar */}
        <aside className="shop-sidebar">
          {/* Search */}
          <div>
            <h3 className="filter-section-title">SEARCH</h3>
            <form onSubmit={handleSearchSubmit} className="filter-search-form">
              <input
                className="filter-search-input"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                placeholder="Search products..."
              />
              <button type="submit" className="filter-search-btn">
                <Search size={14} strokeWidth={2.5} />
              </button>
            </form>
          </div>

          {/* Categories list */}
          <div>
            <h3 className="filter-section-title">CATEGORIES</h3>
            <ul className="filter-cat-list">
              {CATS.map(c => (
                <li key={c}>
                  <button
                    onClick={() => handleCatClick(c)}
                    className={`filter-cat-btn ${activeCat === c ? 'active' : ''}`}
                  >
                    {c !== 'All' && CATEGORY_ICONS[c] && <span style={{ display: 'flex' }}>{CATEGORY_ICONS[c]}</span>}
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Sort selection */}
          <div>
            <h3 className="filter-section-title">SORT BY</h3>
            <div className="sort-select-wrapper">
              <select value={sort} onChange={e => setSort(e.target.value)} className="filter-sort-select">
                <option value="createdAt">Latest drops</option>
                <option value="price">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <ChevronDown className="sort-select-icon" size={16} />
            </div>
          </div>

          {/* Clear filters */}
          {(search || activeCat !== 'All' || sort !== 'createdAt') && (
            <button className="btn-ghost" onClick={handleClearFilters} style={{ width: '100%', fontSize: '0.72rem', padding: '0.6rem 0' }}>
              Clear All Filters
            </button>
          )}
        </aside>

        {/* Grid and Loader */}
        <section className="shop-products-container">
          {loading ? (
            <div className="loader-wrap"><span className="spinner" /></div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '5rem 0' }}>
              <p style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: '2rem', letterSpacing: '0.04em', color: '#7A6A72' }}>No drops found</p>
              <button className="btn-ghost" onClick={handleClearFilters} style={{ marginTop: '1.5rem', fontSize: '0.75rem' }}>View All Drops</button>
            </div>
          ) : (
            <div className="shop-grid">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </section>
      </div>

      {/* Mobile Drawer Backdrop */}
      <div className={`drawer-backdrop ${filterDrawerOpen ? 'open' : ''}`} onClick={() => setFilterDrawerOpen(false)} />

      {/* Mobile Drawer Panel */}
      <div className={`drawer-container ${filterDrawerOpen ? 'open' : ''}`}>
        <div className="drawer-header">
          <span className="drawer-title">FILTERS</span>
          <button className="drawer-close" onClick={() => setFilterDrawerOpen(false)}>✕</button>
        </div>

        <div className="drawer-body">
          {/* Mobile Search */}
          <div>
            <h3 className="filter-section-title">SEARCH</h3>
            <form onSubmit={handleSearchSubmit} className="filter-search-form">
              <input
                className="filter-search-input"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                placeholder="Search products..."
              />
              <button type="submit" className="filter-search-btn">
                <Search size={14} strokeWidth={2.5} />
              </button>
            </form>
          </div>

          {/* Mobile Categories list */}
          <div>
            <h3 className="filter-section-title">CATEGORIES</h3>
            <ul className="filter-cat-list">
              {CATS.map(c => (
                <li key={c}>
                  <button
                    onClick={() => handleCatClick(c)}
                    className={`filter-cat-btn ${activeCat === c ? 'active' : ''}`}
                  >
                    {c !== 'All' && CATEGORY_ICONS[c] && <span style={{ display: 'flex' }}>{CATEGORY_ICONS[c]}</span>}
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Mobile Sort selection */}
          <div>
            <h3 className="filter-section-title">SORT BY</h3>
            <div className="sort-select-wrapper">
              <select value={sort} onChange={e => setSort(e.target.value)} className="filter-sort-select">
                <option value="createdAt">Latest drops</option>
                <option value="price">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <ChevronDown className="sort-select-icon" size={16} />
            </div>
          </div>

          {/* Clear filters */}
          {(search || activeCat !== 'All' || sort !== 'createdAt') && (
            <button className="btn-ghost" onClick={handleClearFilters} style={{ width: '100%', fontSize: '0.72rem', padding: '0.6rem 0', marginTop: 'auto' }}>
              Clear All Filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}