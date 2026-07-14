import { useState, useRef } from "react";
import api from "../../../Services/api";
import toast from "react-hot-toast";

const API_BASE = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000";

const emptyForm = { name: "", slug: "", image: "", description: "", isFeatured: false };

function CategoryModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(
    initial?.image
      ? (initial.image.startsWith("http") ? initial.image : `${API_BASE}${initial.image}`)
      : null
  );
  const fileRef = useRef();

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleName = (v) => {
    set("name", v);
    if (!initial) set("slug", v.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("images", file);

      const { data } = await api.post("/upload", fd);
      set("image", data.urls[0]);
      toast.success("Image uploaded");
    } catch (err) {
      console.error(err);
      toast.error("Image upload failed");
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("Name and slug are required");
      return;
    }
    setSaving(true);
    try {
      if (initial) {
        await api.patch(`/categories/${initial._id}`, form);
        toast.success("Category updated");
      } else {
        await api.post("/categories", form);
        toast.success("Category created");
      }
      onSave();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cat-modal-overlay">
      <style>{`
        .cat-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(26, 18, 24, 0.65);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .cat-modal-card {
          background: #ffffff;
          border-radius: 12px;
          padding: 2rem;
          width: 100%;
          max-width: 440px;
          box-shadow: 0 8px 40px rgba(0,0,0,0.18);
          border: 1px solid #e2e8f0;
          max-height: 92vh;
          overflow-y: auto;
          box-sizing: border-box;
        }

        .cat-modal-card h3 {
          margin: 0 0 1.2rem;
          font-family: 'Bebas Neue', sans-serif;
          font-size: 1.6rem;
          letter-spacing: 0.05em;
          color: #1A1218;
        }

        .cat-modal-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .cat-modal-label {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          color: #64748b;
          margin-bottom: 6px;
        }

        .cat-modal-input {
          width: 100%;
          padding: 0.65rem 0.9rem;
          border: 1.5px solid #EDE8E3;
          border-radius: 8px;
          font-family: inherit;
          font-size: 14px;
          box-sizing: border-box;
          outline: none;
          background: #ffffff;
        }

        .cat-modal-input:focus {
          border-color: #2563eb;
        }

        .cat-image-preview-box {
          margin-top: 6px;
          width: 100%;
          height: 140px;
          border: 2px dashed #cbd5e1;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          overflow: hidden;
          background: #f8fafc;
          position: relative;
        }

        .cat-image-preview-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .cat-modal-btns-row {
          display: flex;
          gap: 0.75rem;
          justify-content: flex-end;
          margin-top: 1rem;
        }

        @media (max-width: 480px) {
          .cat-modal-card {
            padding: 1.5rem 1.2rem;
          }

          .cat-modal-btns-row {
            flex-direction: column-reverse;
          }

          .cat-modal-btns-row button {
            width: 100%;
            padding: 0.75rem 0;
            display: flex;
            align-items: center;
            justify-content: center;
          }
        }
      `}</style>
      
      <div className="cat-modal-card">
        <h3>{initial ? "Edit Category" : "Add Category"}</h3>
        <form onSubmit={handleSubmit} className="cat-modal-form">

          <div>
            <label className="cat-modal-label">Name *</label>
            <input className="cat-modal-input" value={form.name} onChange={e => handleName(e.target.value)} placeholder="e.g. Clothing" required />
          </div>

          <div>
            <label className="cat-modal-label">Slug *</label>
            <input className="cat-modal-input" value={form.slug} onChange={e => set("slug", e.target.value)} placeholder="e.g. clothing" required />
          </div>

          {/* Image upload */}
          <div>
            <label className="cat-modal-label">Image</label>
            <div
              onClick={() => fileRef.current.click()}
              className="cat-image-preview-box"
            >
              {uploading && (
                <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.75)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: "0.82rem", color: "#64748b", fontWeight: 600 }}>Uploading…</span>
                </div>
              )}
              {preview ? (
                <img src={preview} alt="preview" />
              ) : (
                <div style={{ textAlign: "center", color: "#94a3b8" }}>
                  <div style={{ fontSize: "2rem" }}>📷</div>
                  <div style={{ fontSize: "0.78rem", marginTop: 4 }}>Click to upload image</div>
                </div>
              )}
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: "none" }}
            />

            {preview && (
              <button
                type="button"
                onClick={() => { setPreview(null); set("image", ""); fileRef.current.value = ""; }}
                style={{ marginTop: 6, fontSize: "0.75rem", color: "#dc2626", background: "none", border: "none", cursor: "pointer", padding: 0, fontWeight: 600 }}
              >
                ✕ Remove image
              </button>
            )}
          </div>

          <div>
            <label className="cat-modal-label">Description</label>
            <textarea className="cat-modal-input" style={{ resize: "vertical", minHeight: 64 }} value={form.description} onChange={e => set("description", e.target.value)} />
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", cursor: "pointer", fontWeight: 600, color: '#1e293b' }}>
            <input type="checkbox" checked={form.isFeatured} onChange={e => set("isFeatured", e.target.checked)} style={{ width: 16, height: 16 }} />
            Featured category
          </label>

          <div className="cat-modal-btns-row">
            <button type="button" onClick={onClose} className="btn-ghost" style={{ border: "1.5px solid #ccc", minHeight: 40 }}>Cancel</button>
            <button type="submit" disabled={saving || uploading} className="btn-blk" style={{ minHeight: 40, border: "none", opacity: (saving || uploading) ? 0.6 : 1 }}>
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CategoryModal;