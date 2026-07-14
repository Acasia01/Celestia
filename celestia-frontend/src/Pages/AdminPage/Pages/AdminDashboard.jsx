import { useState, useEffect } from "react";
import api from "../../../Services/api";
import Spinner from "../Components/Spinner";
import toast from "react-hot-toast";
import { fmt } from "../Utils/formatCurrently";

function DashboardTab() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredBar, setHoveredBar] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/users')
        ]);
        setStats(statsRes.data);
        setUsers(usersRes.data.users);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Spinner />;
  if (!stats) return <p style={{ color: '#64748b', textAlign: 'center', padding: '3rem' }}>No data available.</p>;

  // Filter out recent 4 users for display
  const recentUsers = users.slice(0, 4);

  // Mock bar chart data with heights & display values
  const chartData = [
    { month: 'Jan', height: 35, val: '₹24,800' },
    { month: 'Feb', height: 60, val: '₹45,200' },
    { month: 'Mar', height: 48, val: '₹38,600' },
    { month: 'Apr', height: 75, val: '₹58,400' },
    { month: 'May', height: 65, val: '₹52,100' },
    { month: 'Jun', height: 90, val: '₹68,500' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', width: '100%' }}>
      <style>{`
        .dashboard-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1.5rem;
        }
        
        .dashboard-header-title-container {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .dashboard-header-icon-box {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          background-color: #eff6ff;
          color: #2563eb;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .dashboard-header-title {
          font-size: 1.5rem;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
        }
        
        .dashboard-header-subtitle {
          font-size: 0.82rem;
          color: #64748b;
          margin: 0.25rem 0 0 0;
          line-height: 1.4;
        }
        
        .dashboard-header-buttons {
          display: flex;
          gap: 0.75rem;
          width: auto;
        }
        
        .btn-header-export {
          padding: 0.55rem 1rem;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #334155;
          font-size: 0.8rem;
          font-weight: 600;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          transition: all 0.15s;
        }
        
        .btn-header-export:hover {
          background: #f8fafc;
        }
        
        .btn-header-report {
          padding: 0.55rem 1rem;
          border: none;
          background: #F39C12;
          color: #ffffff;
          font-size: 0.8rem;
          font-weight: 600;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          transition: all 0.15s;
        }
        
        .btn-header-report:hover {
          background: #e08e0b;
        }
        
        /* KPI Cards Grid */
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
          width: 100%;
        }
        
        .kpi-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 1.25rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
          position: relative;
          overflow: hidden;
        }
        
        .kpi-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
        }
        
        .kpi-card.revenue::before { background-color: #3b82f6; }
        .kpi-card.orders::before { background-color: #10b981; }
        .kpi-card.customers::before { background-color: #f59e0b; }
        .kpi-card.products::before { background-color: #ef4444; }
        
        .kpi-label {
          font-size: 0.72rem;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        .kpi-value {
          font-size: 1.6rem;
          font-weight: 800;
          color: #0f172a;
          margin-top: 0.4rem;
        }
        
        .kpi-subtext {
          font-size: 0.78rem;
          margin-top: 0.4rem;
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }
        
        .kpi-subtext.positive { color: #10b981; font-weight: 600; }
        .kpi-subtext.neutral { color: #64748b; }
        
        .kpi-icon-box {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .kpi-card.revenue .kpi-icon-box { background: #eff6ff; color: #3b82f6; }
        .kpi-card.orders .kpi-icon-box { background: #ecfdf5; color: #10b981; }
        .kpi-card.customers .kpi-icon-box { background: #fffbeb; color: #f59e0b; }
        .kpi-card.products .kpi-icon-box { background: #fef2f2; color: #ef4444; }
        
        /* Middle Grid Layout */
        .mid-grid {
          display: grid;
          grid-template-columns: 2fr 1.2fr;
          gap: 1.5rem;
          width: 100%;
        }
        
        .chart-card, .activity-card, .users-table-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
        }
        
        .card-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        
        .card-title-container {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .card-title-icon {
          color: #64748b;
          display: flex;
          align-items: center;
        }
        
        .card-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: #1e293b;
          margin: 0;
        }
        
        .card-subtitle {
          font-size: 0.78rem;
          color: #64748b;
          margin: 0.25rem 0 0 0;
        }
        
        .btn-card-action {
          padding: 0.35rem 0.75rem;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #475569;
          font-size: 0.75rem;
          font-weight: 600;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.15s;
        }
        
        .btn-card-action:hover {
          background: #f8fafc;
          color: #0f172a;
        }
        
        /* Bar Chart styles */
        .chart-container {
          height: 220px;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          padding: 0 0.5rem;
          position: relative;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 0.5rem;
        }
        
        .chart-grid-lines {
          position: absolute;
          inset: 0 0 0.5rem 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          pointer-events: none;
        }
        
        .grid-line {
          border-top: 1px dashed #f1f5f9;
          width: 100%;
          height: 0;
        }
        
        .chart-bar-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          flex: 1;
          height: 100%;
          justify-content: flex-end;
          position: relative;
          z-index: 10;
        }
        
        .chart-bar {
          width: 32px;
          border-radius: 6px 6px 0 0;
          background: linear-gradient(180deg, #3b82f6 0%, #10b981 100%);
          transition: all 0.2s ease;
          cursor: pointer;
        }
        
        .chart-bar:hover {
          filter: brightness(1.15);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.25);
        }
        
        .chart-tooltip {
          position: absolute;
          background: #0f172a;
          color: #ffffff;
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
          bottom: calc(100% + 8px);
          white-space: nowrap;
          pointer-events: none;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
        }
        
        .chart-tooltip::after {
          content: '';
          position: absolute;
          top: 100%;
          left: 50%;
          transform: translateX(-50%);
          border-width: 4px;
          border-style: solid;
          border-color: #0f172a transparent transparent transparent;
        }
        
        .chart-labels-row {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0.5rem 0 0.5rem;
        }
        
        .chart-label-item {
          width: 32px;
          text-align: center;
          font-size: 11px;
          font-weight: 600;
          color: #94a3b8;
        }
        
        /* Activity Timeline */
        .activity-timeline {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          position: relative;
        }
        
        .activity-timeline::before {
          content: '';
          position: absolute;
          left: 7px;
          top: 8px;
          bottom: 8px;
          width: 2px;
          background: #f1f5f9;
        }
        
        .activity-item {
          display: flex;
          gap: 1rem;
          position: relative;
          z-index: 5;
        }
        
        .activity-dot {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 3px solid #ffffff;
          box-shadow: 0 0 0 1px #e2e8f0;
          flex-shrink: 0;
          margin-top: 2px;
        }
        
        .activity-dot.blue { background: #3b82f6; }
        .activity-dot.green { background: #10b981; }
        .activity-dot.yellow { background: #f59e0b; }
        .activity-dot.purple { background: #8b5cf6; }
        
        .activity-content {
          flex: 1;
        }
        
        .activity-title {
          font-size: 0.8rem;
          font-weight: 600;
          color: #1e293b;
          margin: 0;
        }
        
        .activity-desc {
          font-size: 0.72rem;
          color: #64748b;
          margin: 0.15rem 0 0 0;
        }
        
        /* User Table styles */
        .user-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
        
        .user-table th {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #e2e8f0;
          font-size: 0.68rem;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        .user-table td {
          padding: 0.85rem 1rem;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
          font-size: 0.8rem;
        }
        
        .user-table-row:hover {
          background: #f8fafc;
        }
        
        .user-cell-profile {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .user-cell-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #e2e8f0;
          color: #475569;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.75rem;
          flex-shrink: 0;
        }
        
        .user-badge {
          display: inline-flex;
          align-items: center;
          padding: 2px 8px;
          border-radius: 9999px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }
        
        .user-badge.admin {
          background: #f1f5f9;
          color: #334155;
        }
        
        .user-badge.customer {
          background: #eff6ff;
          color: #1d4ed8;
        }

        /* MEDIA QUERIES FOR DASHBOARD RESPONSIVENESS */
        @media (max-width: 1024px) {
          .kpi-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1rem;
          }
          
          .mid-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
        }

        @media (max-width: 768px) {
          .dashboard-header-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }
          
          .dashboard-header-buttons {
            width: 100%;
            justify-content: flex-start;
          }
          
          .dashboard-header-buttons button {
            flex: 1;
            justify-content: center;
          }

          /* Convert recent users table to mobile list cards */
          .user-table, .user-table thead, .user-table tbody, .user-table tr, .user-table td {
            display: block;
            width: 100%;
          }

          .user-table thead {
            display: none; /* Hide header labels on mobile */
          }

          .user-table tr {
            border: 1px solid #e2e8f0;
            background: #ffffff;
            border-radius: 12px;
            padding: 12px;
            margin-bottom: 12px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.02);
          }

          .user-table td {
            border-bottom: none;
            padding: 6px 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .user-table td::before {
            content: attr(data-label);
            font-weight: 700;
            color: #64748b;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          
          .user-cell-profile {
            width: 100%;
            justify-content: flex-end;
          }
        }

        @media (max-width: 480px) {
          .kpi-grid {
            grid-template-columns: 1fr;
          }
          
          .chart-bar {
            width: 22px;
          }
          
          .chart-label-item {
            width: 22px;
            font-size: 10px;
          }
        }
      `}</style>

      {/* Overview Dashboard Title Bar */}
      <div className="dashboard-header-row">
        <div className="dashboard-header-title-container">
          <div className="dashboard-header-icon-box">
            <i className="fa-solid fa-chart-line" style={{ fontSize: '22px' }}></i>
          </div>
          <div>
            <div className="dashboard-header-subtitle">OVERVIEW</div>
            <h1 className="dashboard-header-title">Dashboard</h1>
            <p className="dashboard-header-subtitle">Monitor performance, sales, users, and support from one clean workspace.</p>
          </div>
        </div>
        <div className="dashboard-header-buttons">
          <button className="btn-header-export" onClick={() => toast.success('Exporting store data...')}>
            <i className="fa-solid fa-file-export" style={{ fontSize: '14px' }}></i>
            Export
          </button>
          <button className="btn-header-report" onClick={() => toast.success('Report generation started!')}>
            <i className="fa-solid fa-file-contract" style={{ fontSize: '14px' }}></i>
            Create Report
          </button>
        </div>
      </div>

      {/* KPI Cards row */}
      <div className="kpi-grid">
        {/* Total Revenue */}
        <div className="kpi-card revenue">
          <div>
            <div className="kpi-label">Revenue</div>
            <div className="kpi-value">{fmt(stats.totalRevenue)}</div>
            <div className="kpi-subtext positive">
              <span>+12.5%</span> <span style={{ color: '#64748b', fontWeight: 500 }}>from last month</span>
            </div>
          </div>
          <div className="kpi-icon-box">
            <i className="fa-solid fa-dollar-sign" style={{ fontSize: '20px' }}></i>
          </div>
        </div>

        {/* Total Orders */}
        <div className="kpi-card orders">
          <div>
            <div className="kpi-label">Orders</div>
            <div className="kpi-value">{stats.totalOrders}</div>
            <div className="kpi-subtext positive">
              <span>+8.2%</span> <span style={{ color: '#64748b', fontWeight: 500 }}>new orders</span>
            </div>
          </div>
          <div className="kpi-icon-box">
            <i className="fa-solid fa-cart-shopping" style={{ fontSize: '20px' }}></i>
          </div>
        </div>

        {/* Total Users */}
        <div className="kpi-card customers">
          <div>
            <div className="kpi-label">Customers</div>
            <div className="kpi-value">{stats.totalUsers}</div>
            <div className="kpi-subtext positive">
              <span>+5.1%</span> <span style={{ color: '#64748b', fontWeight: 500 }}>active users</span>
            </div>
          </div>
          <div className="kpi-icon-box">
            <i className="fa-solid fa-users" style={{ fontSize: '20px' }}></i>
          </div>
        </div>

        {/* Total Products */}
        <div className="kpi-card products">
          <div>
            <div className="kpi-label">Products</div>
            <div className="kpi-value">{stats.totalProducts}</div>
            <div className="kpi-subtext positive">
              <span>+1.2%</span> <span style={{ color: '#64748b', fontWeight: 500 }}>this week</span>
            </div>
          </div>
          <div className="kpi-icon-box">
            <i className="fa-solid fa-box" style={{ fontSize: '20px' }}></i>
          </div>
        </div>
      </div>

      {/* Chart and Activity rows */}
      <div className="mid-grid">
        {/* Sales Performance Chart Card */}
        <div className="chart-card">
          <div className="card-header-row">
            <div className="card-title-container">
              <span className="card-title-icon">
                <i className="fa-solid fa-chart-column" style={{ fontSize: '18px' }}></i>
              </span>
              <div>
                <h3 className="card-title">Sales Performance</h3>
                <p className="card-subtitle">Monthly revenue compared with targets.</p>
              </div>
            </div>
            <button className="btn-card-action" onClick={() => toast.success('Detailed analytics screen is in development.')}>View Details</button>
          </div>

          {/* Bar chart rendering */}
          <div className="chart-container">
            <div className="chart-grid-lines">
              <div className="grid-line"></div>
              <div className="grid-line"></div>
              <div className="grid-line"></div>
              <div className="grid-line"></div>
              <div className="grid-line"></div>
            </div>

            {chartData.map((bar, index) => (
              <div 
                key={bar.month} 
                className="chart-bar-wrapper"
                onMouseEnter={() => setHoveredBar(index)}
                onMouseLeave={() => setHoveredBar(null)}
              >
                <div 
                  className="chart-bar" 
                  style={{ height: `${bar.height}%` }}
                ></div>
                {hoveredBar === index && (
                  <div className="chart-tooltip">
                    {bar.val}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="chart-labels-row">
            {chartData.map((bar) => (
              <div key={bar.month} className="chart-label-item">
                {bar.month}
              </div>
            ))}
          </div>
        </div>

        {/* Team Activity list */}
        <div className="activity-card">
          <div className="card-header-row" style={{ marginBottom: '1.25rem' }}>
            <div className="card-title-container">
              <span className="card-title-icon">
                <i className="fa-solid fa-users-gear" style={{ fontSize: '18px' }}></i>
              </span>
              <div>
                <h3 className="card-title">Team Activity</h3>
                <p className="card-subtitle">Recent updates.</p>
              </div>
            </div>
          </div>

          <div className="activity-timeline">
            {/* Real order updates if available */}
            {stats.recentOrders && stats.recentOrders.length > 0 && (
              <div className="activity-item">
                <div className="activity-dot purple"></div>
                <div className="activity-content">
                  <h4 className="activity-title">Order {stats.recentOrders[0].orderNumber} placed</h4>
                  <p className="activity-desc">
                    {stats.recentOrders[0].user?.name || stats.recentOrders[0].guestEmail || 'Guest'} purchased for {fmt(stats.recentOrders[0].totalPrice)}
                  </p>
                </div>
              </div>
            )}

            <div className="activity-item">
              <div className="activity-dot blue"></div>
              <div className="activity-content">
                <h4 className="activity-title">New campaign launched</h4>
                <p className="activity-desc">Marketing team published the May offer.</p>
              </div>
            </div>

            <div className="activity-item">
              <div className="activity-dot green"></div>
              <div className="activity-content">
                <h4 className="activity-title">Payment batch cleared</h4>
                <p className="activity-desc">246 invoices were processed successfully.</p>
              </div>
            </div>

            <div className="activity-item">
              <div className="activity-dot yellow"></div>
              <div className="activity-content">
                <h4 className="activity-title">Support queue rising</h4>
                <p className="activity-desc">Average first response time is 18 minutes.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Users Table */}
      <div className="users-table-card">
        <div className="card-header-row" style={{ marginBottom: '1.25rem' }}>
          <div className="card-title-container">
            <span className="card-title-icon">
              <i className="fa-solid fa-users" style={{ fontSize: '18px' }}></i>
            </span>
            <div>
              <h3 className="card-title">Recent Users</h3>
              <p className="card-subtitle">Latest account activity across the workspace.</p>
            </div>
          </div>
          <button className="btn-card-action" onClick={() => toast.success('Manage Users via the Users tab!')}>Manage Users</button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="user-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.map((u) => {
                const initials = u.name ? u.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() : 'U';
                return (
                  <tr key={u._id} className="user-table-row">
                    <td data-label="User">
                      <div className="user-cell-profile">
                        <div className="user-cell-avatar">{initials}</div>
                        <span style={{ fontWeight: 600, color: '#1e293b' }}>{u.name}</span>
                      </div>
                    </td>
                    <td data-label="Email" style={{ color: '#475569' }}>{u.email}</td>
                    <td data-label="Role">
                      <span className={`user-badge ${u.role === 'admin' ? 'admin' : 'customer'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td data-label="Joined" style={{ color: '#64748b' }}>
                      {new Date(u.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                  </tr>
                );
              })}
              {recentUsers.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>
                    No users registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default DashboardTab;