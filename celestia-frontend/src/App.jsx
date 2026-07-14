import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './Context/AuthContext';
import { CartProvider } from './Context/CartContext'; 
import { WishlistProvider } from './Context/WishlistContext';
import Navbar from './Components/Navbar/Navbar';
import Footer from './Components/Footer/Footer';
import CartDrawer from './Components/CartDrawer/CartDrawer';
import AuthModal from './Components/AuthModal/AuthModel';
import HomePage from './Pages/HomePage/HomePage';
import ShopPage from './Pages/ShopPage/ShopPage';
import ProductPage from './Pages/ProductPage/ProductPage';
import CartPage from './Pages/CartPage/CartPage';
import CheckoutPage from './Pages/CheckoutPage/CheckoutPage';
import OrderSuccessPage from './Pages/OrderSucessPage/OrderSuccessPage';
import ProfilePage from './Pages/ProfilePage/ProfilePage';
import OrdersPage from './Pages/OrderPage/OrderPage';
import AdminPage from './Pages/AdminPage/AdminPage';
import AboutPage from './Pages/AboutPage/AboutPage';
import ContactPage from './Pages/ContactPage/ContactPage';
import WishlistPage from './Pages/WishlistPage/WishlistPage';

console.log('API URL:', import.meta.env.VITE_API_URL);

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/" replace />;
};

const AppInner = () => {
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div style={{ minHeight: '100vh', background: '#FDFBF9', display: 'flex', flexDirection: 'column' }}>
      {!isAdmin && <Navbar onCartOpen={() => setCartOpen(true)} onAuthOpen={() => setAuthOpen(true)} />}
      <div className={isAdmin ? "" : `main-content-wrapper ${location.pathname === '/' ? 'is-home' : ''}`} style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage onAuthOpen={() => setAuthOpen(true)} />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/shop/:category" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<ProtectedRoute> <WishlistPage /> </ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute> <CheckoutPage /></ProtectedRoute>} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/profile" element={<ProtectedRoute> <ProfilePage /> </ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute> <OrdersPage /> </ProtectedRoute>} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </div>
      {!isAdmin && <Footer />}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onAuthOpen={() => setAuthOpen(true)} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '0.82rem',
            background: '#1A1218',
            color: '#FDFBF9',
            border: '1.5px solid #1A1218',
          },
        }}
      />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <AppInner />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}