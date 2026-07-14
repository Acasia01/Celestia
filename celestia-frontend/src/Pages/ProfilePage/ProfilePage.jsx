import React from 'react';
import { useAuth } from '../../Context/AuthContext';
import { Link } from 'react-router-dom';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  return (
    <div className="profile-page-container">
      <style>{`
        .profile-page-container {
          max-width: 600px;
          margin: 0 auto;
          padding: clamp(2rem, 5vw, 4rem) 1.5rem;
        }

        .profile-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(2rem, 5vw, 3rem);
          letter-spacing: 0.04em;
          margin-bottom: 2rem;
          color: #1A1218;
          border-bottom: 1.5px solid #1A1218;
          padding-bottom: 8px;
        }

        .profile-card {
          background: #F7EEE8;
          border: 1.5px solid #1A1218;
          padding: 2rem;
          margin-bottom: 2rem;
          border-radius: 8px;
        }

        .profile-eyebrow {
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #C4705A;
          margin-bottom: 0.5rem;
        }

        .profile-name {
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 6px;
          color: #1A1218;
        }

        .profile-email {
          font-size: 0.9rem;
          color: #7A6A72;
        }

        .profile-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .profile-actions a, .profile-actions button {
          min-height: 48px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>

      <h1 className="profile-title">MY ACCOUNT</h1>
      
      <div className="profile-card">
        <p className="profile-eyebrow">Personal Profile</p>
        <p className="profile-name">{user?.name}</p>
        <p className="profile-email">{user?.email}</p>
      </div>

      <div className="profile-actions">
        <Link to="/orders" className="btn-ghost">View My Orders</Link>
        <button className="btn-ghost" onClick={logout} style={{ color: '#C4705A', borderColor: '#C4705A' }}>
          Sign Out
        </button>
      </div>
    </div>
  );
}