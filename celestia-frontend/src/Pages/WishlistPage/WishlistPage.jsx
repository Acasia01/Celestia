import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../Services/api';
import ProductCard from '../../Components/ProductCard/ProductCard';
import { useWishlist } from '../../Context/WishlistContext';
import './WishlistPage.css';

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { wishlist } = useWishlist();

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const { data } = await api.get('/users/profile');
        setWishlistItems(data.user.wishlist || []);
      } catch (err) {
        console.error('Error fetching wishlist:', err);
        setError('Failed to load wishlist. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  // Filter out items that are no longer in the wishlist context (in case the user removed them)
  const displayItems = wishlistItems.filter(item => wishlist.includes(item._id));

  return (
    <div className="wishlist-page">
      <header className="wishlist-header">
        <div className="wishlist-header-inner">
          <h1 className="wishlist-title">YOUR WISHLIST</h1>
        </div>
      </header>

      <div className="container">
        <section className="wishlist-content">
          {loading ? (
            <div className="loader-wrap"><span className="spinner" /></div>
          ) : error ? (
            <div className="error-message">{error}</div>
          ) : displayItems.length === 0 ? (
            <div className="empty-wishlist">
              <p>Your wishlist is empty.</p>
              <Link to="/shop" className="btn-primary" style={{ marginTop: '1.5rem', display: 'inline-block' }}>
                Explore the Shop
              </Link>
            </div>
          ) : (
            <div className="wishlist-grid">
              {displayItems.map(p => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
