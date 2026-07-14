import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext';
import toast from 'react-hot-toast';

import AdminDashboard from './Pages/AdminDashboard';
import AdminProducts from './Pages/AdminProducts';
import AdminCategories from './Pages/AdminCategories';
import AdminOrders from './Pages/AdminOrders';
import AdminUsers from './Pages/AdminUsers';

export default function AdminPage() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('Dashboard');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (user === null) { navigate('/'); return; }
    if (user && !isAdmin) { toast.error('Admin access only'); navigate('/'); }
  }, [user, isAdmin, navigate]);

  if (!user || !isAdmin) return null;

  const handleLogoutClick = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const closeSidebar = () => setSidebarOpen(false);

  // Setup sidebar navigation items
  const activeTabs = ['Dashboard', 'Products', 'Categories', 'Orders', 'Users'];

  const allTabs = [
    {
      name: 'Dashboard', icon: (
        <i className="fa-solid fa-house" style={{ fontSize: '18px' }}></i>
      ), isActiveTab: true
    },
    {
      name: 'Products', icon: (
        <i className="fa-solid fa-box" style={{ fontSize: '18px' }}></i>
      ), isActiveTab: true
    },
    {
      name: 'Categories', icon: (
        <i className="fa-solid fa-tags" style={{ fontSize: '18px' }}></i>
      ), isActiveTab: true
    },
    {
      name: 'Orders', icon: (
        <i className="fa-solid fa-receipt" style={{ fontSize: '18px' }}></i>
      ), isActiveTab: true
    },
    {
      name: 'Users', icon: (
        <i className="fa-solid fa-users" style={{ fontSize: '18px' }}></i>
      ), isActiveTab: true
    },
  ];

  const handleTabClick = (item) => {
    if (item.isActiveTab) {
      setTab(item.name);
    }
    setSidebarOpen(false); // close sidebar drawer on mobile after clicking tab
  };

  // Get user initials for display
  const userInitials = user.name
    ? user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : user.email.slice(0, 2).toUpperCase();

  return (
    <div className="admin-panel-container">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');
        
        .admin-panel-container {
          display: flex;
          min-height: 100vh;
          background-color: #f8fafc;
          font-family: 'Plus Jakarta Sans', 'DM Sans', sans-serif;
          width: 100%;
        }
        
        .admin-sidebar {
          width: 260px;
          background: #ffffff;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: sticky;
          top: 0;
          z-index: 600;
          flex-shrink: 0;
        }

        .admin-sidebar-overlay {
          position: fixed;
          inset: 0;
          background: rgba(26, 18, 24, 0.4);
          z-index: 599;
          animation: fadeIn 0.2s ease;
        }
        
        .admin-sidebar-header {
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .admin-logo-box {
          width: 38px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .admin-logo-text-title {
          font-size: 0.95rem;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.01em;
          line-height: 1.2;
        }
        
        .admin-logo-text-sub {
          font-size: 0.72rem;
          font-weight: 500;
          color: #64748b;
          line-height: 1.1;
        }
        
        .admin-sidebar-menu {
          flex: 1;
          overflow-y: auto;
          padding: 1.25rem 0.85rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        
        .admin-sidebar-menu::-webkit-scrollbar {
          width: 4px;
        }
        .admin-sidebar-menu::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 2px;
        }
        
        .sidebar-item {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          padding: 0.65rem 0.85rem;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 500;
          color: #64748b;
          cursor: pointer;
          transition: all 0.15s ease;
          border: none;
          background: transparent;
          width: 100%;
          text-align: left;
        }
        
        .sidebar-item:hover {
          background: #f8fafc;
          color: #F39C12;
        }
        
        .sidebar-item.active {
          background: #fff8ec;
          color: #F39C12;
          font-weight: 600;
        }
        
        .sidebar-item-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .admin-sidebar-profile {
          padding: 1.25rem 1rem;
          border-top: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: #f8fafc;
        }
        
        .profile-avatar-circle {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #cbd5e1;
          color: #1e293b;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.8rem;
          flex-shrink: 0;
        }
        
        .profile-text-name {
          font-size: 0.82rem;
          font-weight: 600;
          color: #1e293b;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .profile-text-role {
          font-size: 0.7rem;
          color: #64748b;
        }
        
        .admin-content-wrapper {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
          height: 100vh;
        }
        
        .admin-header {
          height: 70px;
          background: #ffffff;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 1.5rem;
          flex-shrink: 0;
        }
        
        .header-left {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex: 1;
        }
        
        .menu-toggle-btn {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          cursor: pointer;
        }
        
        .menu-toggle-btn:hover {
          background: #f8fafc;
          color: #1e293b;
        }
        
        .header-right {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .header-icon-btn {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          cursor: pointer;
          position: relative;
        }
        
        .header-icon-btn:hover {
          background: #f8fafc;
          color: #1e293b;
        }
        
        .notification-badge {
          position: absolute;
          top: 6px;
          right: 6px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #ef4444;
          border: 1.5px solid #ffffff;
        }
        
        .header-profile-dropdown {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          padding: 4px 10px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          transition: all 0.15s;
          position: relative;
          background: #ffffff;
        }
        
        .header-profile-dropdown:hover {
          background: #f8fafc;
        }
        
        .dropdown-avatar {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          background: #10b981;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.75rem;
        }
        
        .dropdown-name-label {
          font-size: 0.8rem;
          font-weight: 600;
          color: #1e293b;
        }
        
        .dropdown-menu-list {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 8px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          width: 170px;
          display: flex;
          flex-direction: column;
          padding: 4px;
          z-index: 200;
        }
        
        .dropdown-menu-item {
          padding: 8px 12px;
          border-radius: 6px;
          border: none;
          background: transparent;
          color: #334155;
          font-size: 13px;
          font-weight: 500;
          text-align: left;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
        }
        
        .dropdown-menu-item:hover {
          background: #f1f5f9;
        }
        
        .dropdown-menu-item.logout {
          color: #ef4444;
        }
        
        .dropdown-menu-item.logout:hover {
          background: #fef2f2;
        }
        
        .admin-main-content-scroll {
          flex: 1;
          overflow-y: auto;
          padding: 2rem 2rem;
          background-color: #f8fafc;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* RESPONSIVE LAYOUTS FOR ADMIN */
        @media (max-width: 768px) {
          .admin-sidebar {
            position: fixed;
            top: 0;
            left: 0;
            bottom: 0;
            transform: translateX(-100%);
            transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            height: 100vh;
            border-right: 1.5px solid #e2e8f0;
          }

          .admin-sidebar.open {
            transform: translateX(0);
          }

          .admin-header {
            padding: 0 1rem;
            height: 60px;
          }

          .admin-main-content-scroll {
            padding: 1.5rem 1rem;
          }
          
        }

        @media (min-width: 769px) {
          .menu-toggle-btn {
            display: none; /* hide toggle trigger on desktop */
          }
        }
      `}</style>

      {/* Mobile Sidebar backdrop */}
      {sidebarOpen && <div className="admin-sidebar-overlay" onClick={closeSidebar} />}

      {/* Left Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Header Logo */}
        <div className="admin-sidebar-header" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '24px' }}>
          <img
            src="/logo.png"
            alt="Celestia Logo"
            style={{ width: '48px', height: '48px', objectFit: 'contain', flexShrink: 0 }}
          />
          <div>
            <div style={{ fontWeight: '800', fontSize: '1.15rem', color: '#373739ff', whiteSpace: 'nowrap', margin: 0, letterSpacing: '-0.02em', lineHeight: '1.2' }}>
              Admin Dashboard
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="admin-sidebar-menu">
          {allTabs.map((item) => {
            const isWorking = item.isActiveTab;
            const isTabActive = isWorking && tab === item.name;
            return (
              <button
                key={item.name}
                onClick={() => handleTabClick(item)}
                className={`sidebar-item ${isTabActive ? 'active' : ''}`}
              >
                <span className="sidebar-item-icon">{item.icon}</span>
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom Profile Section */}
        <div className="admin-sidebar-profile">
          <div className="profile-avatar-circle">
            {userInitials}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="profile-text-name">{user.name || 'Admin'}</div>
            <div className="profile-text-role">{user.email}</div>
          </div>
        </div>
      </aside>

      {/* Right Content Area */}
      <div className="admin-content-wrapper">
        {/* Header */}
        <header className="admin-header">
          <div className="header-left">
            <button className="menu-toggle-btn" onClick={() => setSidebarOpen(true)}>
              <i className="fa-solid fa-bars" style={{ fontSize: '18px' }}></i>
            </button>
          </div>

          <div className="header-right">
            {/* Notifications */}
            <button className="header-icon-btn" onClick={() => toast.success('You are up to date!')}>
              <i className="fa-solid fa-bell" style={{ fontSize: '16px' }}></i>
              <span className="notification-badge"></span>
            </button>

            {/* Profile Dropdown */}
            <div
              className="header-profile-dropdown"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
            >
              <div className="dropdown-avatar">{userInitials}</div>
              <span className="dropdown-name-label">{user.name || 'Admin'}</span>
              <i className="fa-solid fa-chevron-down" style={{ fontSize: '12px', transition: 'transform 0.15s', transform: userMenuOpen ? 'rotate(180deg)' : 'none', color: '#64748b' }}></i>

              {userMenuOpen && (
                <div className="dropdown-menu-list" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => { setUserMenuOpen(false); navigate('/'); }} className="dropdown-menu-item">
                    <i className="fa-solid fa-store" style={{ fontSize: '14px' }}></i>
                    Back to Store
                  </button>
                  <button onClick={handleLogoutClick} className="dropdown-menu-item logout">
                    <i className="fa-solid fa-right-from-bracket" style={{ fontSize: '14px' }}></i>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Content Container */}
        <main className="admin-main-content-scroll">
          {tab === 'Dashboard' && <AdminDashboard />}
          {tab === 'Products' && <AdminProducts />}
          {tab === 'Categories' && <AdminCategories />}
          {tab === 'Orders' && <AdminOrders />}
          {tab === 'Users' && <AdminUsers />}
        </main>
      </div>
    </div>
  );
}