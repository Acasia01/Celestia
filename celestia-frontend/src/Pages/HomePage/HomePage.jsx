import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../Services/api';
import ProductCard from '../../Components/ProductCard/ProductCard';
import heroBg1 from '../../assets/hero_bg_1.png';
import heroBg2 from '../../assets/hero_bg_2.png';
import heroBg3 from '../../assets/hero_bg_3.png';
import './HomePage.css';

export default function HomePage() {
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % 3);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    api
      .get('/products?tag=new&limit=8')
      .then((r) => { setNewArrivals(r.data.products); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    api
      .get('/categories')
      .then((r) => setCategories(r.data))
      .catch((err) => console.error('Failed to load categories:', err));
  }, []);

  return (
    <div>


      {/* ── Hero ── */}
      <section className="hero">
        {/* Dynamic Background Layers for Smooth Fade Transition */}
        <div
          className="hero-bg-layer"
          style={{
            backgroundImage: `url(${heroBg1})`,
            opacity: currentImageIndex === 0 ? 1 : 0
          }}
        />
        <div
          className="hero-bg-layer"
          style={{
            backgroundImage: `url(${heroBg2})`,
            opacity: currentImageIndex === 1 ? 1 : 0
          }}
        />
        <div
          className="hero-bg-layer"
          style={{
            backgroundImage: `url(${heroBg3})`,
            opacity: currentImageIndex === 2 ? 1 : 0
          }}
        />

        <div className="hero-left">
          <p className="hero-tag">
            <span className="hero-line" />
            THE CELESTIA SIGNATURE
          </p>

          <h1 className="hero-title">
            RADIATE YOUR<br />
            ENERGY
          </h1>

          <p className="hero-desc">
            Step into a world of bold aesthetics. Carefully curated clothing, jewellery, and fragrances designed to make you the center of gravity.
          </p>

          <div className="hero-btns">
            <button
              className="btn-blk"
              onClick={() => navigate("/shop")}
            >
              EXPLORE THE UNIVERSE
            </button>
          </div>
        </div>
        <div className="hero-right-img">
          <img src="\src\assets\hero section image.png" alt="Celestia Cosmos Collection" />
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="categories-wrapper">

        {/* Header */}
        <div className="categories-header">
          <div>
            <p className="categories-eyebrow">Explore by category</p>
            <p className="categories-title">SHOP THE UNIVERSE</p>
          </div>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              key={category._id}
              to={`/shop/${encodeURIComponent(category.name)}`}
              className="category-card"
            >
              <div className="category-img-wrapper">
                {category.image ? (
                  <img
                    src={category.image.startsWith("http")
                      ? category.image
                      : `${import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000"}${category.image}`
                    }
                    alt={category.name}
                  />
                ) : (
                  <span className="category-img-placeholder">👗</span>
                )}
              </div>
              <h3>{category.name}</h3>
            </Link>
          ))}
        </div>

        <button className="btn-ghost" onClick={() => navigate('/shop')}>
          View All →
        </button>

      </section>

      {/* ── Editorial Band ── */}
      <div className="editorial-band">
        <p className="editorial-quote">
          Dress for the woman you're becoming,<br />
          not the one you used to be.
        </p>
        <div className="editorial-cta">
          <button className="btn-ghost" onClick={() => navigate('/shop')}>
            Explore the Universe →
          </button>
        </div>
      </div>

      {/* ── New Arrivals ── */}
      <section className="new-arrivals">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="section-eyebrow">Just dropped</p>
              <p className="section-title">NEW DROPS</p>
            </div>
            <button className="btn-ghost" onClick={() => navigate('/shop?tag=new')}>
              View All →
            </button>
          </div>

          {loading ? (
            <div className="loader-wrap">
              <span className="spinner" />
            </div>
          ) : (
            <div className="products-grid">
              {newArrivals.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}