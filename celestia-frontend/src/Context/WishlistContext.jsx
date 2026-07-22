import React, { createContext, useContext, useState, useCallback } from 'react';
import api from '../Services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  React.useEffect(() => {
    if (user) {
      api.get('/auth/me')
        .then(({ data }) => {
          if (data.user && data.user.wishlist) {
            setWishlist(data.user.wishlist.map(p => p._id || p));
          }
        })
        .catch(() => {});
    } else {
      setWishlist([]);
    }
  }, [user]);


  const toggle = useCallback(async (productId) => {
    if (!user) return false; // signal to show auth modal
    try {
      const { data } = await api.post(`/users/wishlist/${productId}`);
      setWishlist(data.wishlist.map(p => p._id || p));
      return true;
    } catch { return true; }
  }, [user]);

  const isWished = useCallback((id) => wishlist.includes(id?.toString()), [wishlist]);

  return (
    <WishlistContext.Provider value={{ wishlist, setWishlist, toggle, isWished }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);