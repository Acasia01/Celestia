import { useEffect, useState } from "react";
import api from "../../../Services/api";
import toast from "react-hot-toast";
import Spinner from "../Components/Spinner"
import CategoryModal from "./AdminCategoryModal";

const API_BASE = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | category object

  const fetchCategories = async () => {
    try {
      const { data } = await api.get("/categories");
      setCategories(data);
    } catch {
      toast.error("Failed to load categories");
    }
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const { data } = await api.get("/categories");
        if (!cancelled) setCategories(data);
      } catch {
        if (!cancelled) toast.error("Failed to load categories");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, []);

  const deleteCategory = async (id) => {
    if (!confirm("Delete this category?")) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success("Category deleted");
      await fetchCategories();
    } catch {
      toast.error("Failed to delete category");
    }
  };

  const handleSaved = () => {
    setModal(null);
    fetchCategories();
  };

  if (loading) return <Spinner />;

  return (
    <div className="admin-categories-tab">
      <style>{`
        .admin-categories-tab {
          width: 100%;
        }

        .categories-top-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 1.5rem;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .btn-add-category {
          background: #F39C12;
          color: #fff;
          border: none;
          padding: 10px 18px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.15s;
          height: 40px;
          display: inline-flex;
          align-items: center;
        }

        .btn-add-category:hover {
          background: #e08e0b;
        }

        /* Categories Table */
        .categories-table {
          width: 100%;
          border-collapse: collapse;
        }

        .categories-table th {
          text-align: left;
          padding: 12px 14px;
          border-bottom: 1px solid #e2e8f0;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #64748b;
          background: #f8fafc;
        }

        .categories-table td {
          padding: 12px 14px;
          border-bottom: 1px solid #e2e8f0;
          vertical-align: middle;
        }

        .categories-table tr:hover {
          background-color: #f8fafc;
        }

        .btn-cat-edit {
          padding: 6px 14px;
          border-radius: 6px;
          border: none;
          background: #eff6ff;
          color: #2563eb;
          cursor: pointer;
          font-size: 0.78rem;
          font-weight: 600;
          margin-right: 6px;
          transition: background 0.15s;
        }

        .btn-cat-edit:hover {
          background: #dbeafe;
        }

        .btn-cat-delete {
          padding: 6px 14px;
          border-radius: 6px;
          border: none;
          background: #fef2f2;
          color: #dc2626;
          cursor: pointer;
          font-size: 0.78rem;
          font-weight: 600;
          transition: background 0.15s;
        }

        .btn-cat-delete:hover {
          background: #fee2e2;
        }

        /* Responsive Breaks */
        @media (max-width: 768px) {
          .categories-top-row {
            flex-direction: column;
            align-items: stretch;
          }

          .btn-add-category {
            justify-content: center;
            width: 100%;
          }

          /* Convert categories table to card elements on mobile */
          .categories-table, .categories-table thead, .categories-table tbody, .categories-table tr, .categories-table td {
            display: block;
            width: 100%;
          }

          .categories-table thead {
            display: none; /* Hide headings */
          }

          .categories-table tr {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 1rem;
            margin-bottom: 1rem;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
          }

          .categories-table td {
            border-bottom: none;
            padding: 6px 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .categories-table td::before {
            content: attr(data-label);
            font-weight: 700;
            color: #64748b;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }

          .categories-table td:first-child {
            padding-bottom: 12px;
            border-bottom: 1px solid #f1f5f9;
            margin-bottom: 8px;
            justify-content: flex-end;
          }

          .categories-table td:first-child::before {
            content: "Image";
            margin-right: auto;
          }

          .categories-table td:last-child {
            border-top: 1px solid #f1f5f9;
            margin-top: 8px;
            padding-top: 12px;
            justify-content: flex-end;
          }
          
          .categories-table td:last-child::before {
            display: none; /* hide action prefix */
          }
        }
      `}</style>

      {modal && (
        <CategoryModal
          initial={modal === "add" ? null : modal}
          onSave={handleSaved}
          onClose={() => setModal(null)}
        />
      )}

      <div className="categories-top-row">
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>Categories</h2>
        <button onClick={() => setModal("add")} className="btn-add-category">
          + Add Category
        </button>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="categories-table">
          <thead>
            <tr>
              {['Image', 'Name', 'Slug', 'Featured', 'Actions'].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category._id} style={{ background: '#fff' }}>
                <td data-label="Image">
                  {category.image ? (
                    <img
                      src={category.image.startsWith("http") ? category.image : `${API_BASE}${category.image}`}
                      alt={category.name}
                      width={50} height={50}
                      style={{ objectFit: "cover", borderRadius: 8, border: "1px solid #e2e8f0" }}
                    />
                  ) : (
                    <div style={{ width: 50, height: 50, background: "#f8fafc", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", border: "1px solid #e2e8f0" }}>🏷️</div>
                  )}
                </td>
                <td data-label="Name"><strong style={{ color: '#1e293b' }}>{category.name}</strong></td>
                <td data-label="Slug"><code style={{ fontSize: "0.8rem", background: "#f1f5f9", padding: "4px 8px", borderRadius: 6, color: '#334155' }}>{category.slug}</code></td>
                <td data-label="Featured">
                  {category.isFeatured ? <span style={{ color: "#16a34a", fontWeight: 700, fontSize: '0.8rem' }}>✅ Featured</span> : <span style={{ color: "#94a3b8" }}>—</span>}
                </td>
                <td data-label="Actions">
                  <button className="btn-cat-edit" onClick={() => setModal(category)}>Edit</button>
                  <button className="btn-cat-delete" onClick={() => deleteCategory(category._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {categories.length === 0 && (
          <div style={{ textAlign: "center", padding: "3rem", color: "#7A6A72" }}>
            <p style={{ fontSize: "1.1rem" }}>No categories yet.</p>
            <p style={{ fontSize: "0.85rem" }}>Click "+ Add Category" to create your first one.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminCategories;