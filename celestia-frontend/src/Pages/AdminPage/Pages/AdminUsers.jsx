import { useState, useEffect } from "react";
import { useAuth } from "../../../Context/AuthContext";
import api from "../../../Services/api";
import toast from "react-hot-toast";
import Spinner from "../Components/Spinner";

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: me } = useAuth();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await api.get('/users');
        setUsers(data.users);
      } catch {
        toast.error('Failed to load users');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const refreshUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data.users);
    } catch {
      toast.error('Failed to load users');
    }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted');
      refreshUsers();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to delete user');
    }
  };

  return (
    <div className="admin-users-tab">
      <style>{`
        .admin-users-tab {
          width: 100%;
        }

        .users-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .users-table th {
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

        .users-table td {
          padding: 12px 14px;
          border-bottom: 1px solid #e2e8f0;
          vertical-align: middle;
        }

        .users-table tr:hover {
          background-color: #f8fafc;
        }

        .avatar-circle-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #eff6ff;
          color: #2563eb;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 13px;
          flex-shrink: 0;
        }

        .role-badge {
          display: inline-block;
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .role-badge.admin {
          background: #f1f5f9;
          color: #334155;
        }

        .role-badge.customer {
          background: #eff6ff;
          color: #1d4ed8;
        }

        .btn-delete-user {
          background: #FEF2F2;
          color: #B91C1C;
          border: none;
          padding: 5px 12px;
          borderRadius: 6px;
          fontWeight: 600;
          cursor: pointer;
          fontSize: 12px;
          transition: background 0.15s;
        }

        .btn-delete-user:hover {
          background: #fee2e2;
        }

        @media (max-width: 768px) {
          /* Convert users table to mobile list cards */
          .users-table, .users-table thead, .users-table tbody, .users-table tr, .users-table td {
            display: block;
            width: 100%;
          }

          .users-table thead {
            display: none; /* Hide header columns on mobile */
          }

          .users-table tr {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 1rem;
            margin-bottom: 1rem;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
          }

          .users-table td {
            border-bottom: none;
            padding: 6px 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .users-table td::before {
            content: attr(data-label);
            font-weight: 700;
            color: #64748b;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }

          .users-table td:first-child {
            padding-bottom: 12px;
            border-bottom: 1px solid #f1f5f9;
            margin-bottom: 8px;
            justify-content: flex-end;
          }

          .users-table td:first-child::before {
            content: "User";
            margin-right: auto;
          }

          .users-table td:last-child {
            border-top: 1px solid #f1f5f9;
            margin-top: 8px;
            padding-top: 12px;
            justify-content: flex-end;
          }

          .users-table td:last-child::before {
            display: none; /* Hide action prefix */
          }
        }
      `}</style>

      {loading ? <Spinner /> : (
        <div style={{ overflowX: 'auto' }}>
          <table className="users-table">
            <thead>
              <tr>
                {['Name', 'Email', 'Role', 'Joined', 'Actions'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u._id} style={{ background: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td data-label="Name">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar-circle-icon">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, color: '#1e293b' }}>{u.name}</span>
                    </div>
                  </td>
                  <td data-label="Email" style={{ color: '#475569' }}>{u.email}</td>
                  <td data-label="Role">
                    <span className={`role-badge ${u.role === 'admin' ? 'admin' : 'customer'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td data-label="Joined" style={{ color: '#64748b' }}>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                  <td data-label="Actions">
                    {u._id !== me?._id ? (
                      <button onClick={() => deleteUser(u._id)} className="btn-delete-user">Delete</button>
                    ) : (
                      <span style={{ color: '#94a3b8', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase' }}>Current User</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default UsersTab;