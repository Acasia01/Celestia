import { useState, useRef } from "react";
import api from "../../../Services/api";
import toast from "react-hot-toast";

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

function ImageUploader({ images = [], onChange }) {
  const inputRef = useRef();
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const uploadFiles = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach(f => formData.append('images', f));
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange([...images, ...data.urls]);
      toast.success(`${data.urls.length} image(s) uploaded`);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    uploadFiles(e.dataTransfer.files);
  };

  const removeImage = (idx) => onChange(images.filter((_, i) => i !== idx));

  const moveImage = (from, to) => {
    const arr = [...images];
    const [item] = arr.splice(from, 1);
    arr.splice(to, 0, item);
    onChange(arr);
  };

  return (
    <div>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
        Product Images {images.length > 0 && <span style={{ color: '#C4705A' }}>({images.length}) — first image is cover</span>}
      </label>

      {/* Drop zone */}
      <div
        onClick={() => !uploading && inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragOver ? '#C4705A' : '#EDE8E3'}`,
          borderRadius: 10,
          padding: '1.5rem',
          textAlign: 'center',
          cursor: uploading ? 'not-allowed' : 'pointer',
          background: dragOver ? '#FFF8F5' : '#FDFBF9',
          transition: 'all 0.2s',
          marginBottom: 12,
        }}
      >
        {uploading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, color: '#9CA3AF' }}>
            <div style={{ width: 18, height: 18, border: '2px solid #EDE8E3', borderTop: '2px solid #C4705A', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            Uploading…
          </div>
        ) : (
          <>
            <div style={{ fontSize: 28, marginBottom: 6 }}>📸</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1218' }}>Click or drag & drop images</div>
            <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>JPG, PNG, WebP · max 5MB each · up to 5 at once</div>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => uploadFiles(e.target.files)}
        />
      </div>

      {/* Image previews */}
      {images.length > 0 && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {images.map((url, i) => (
            <div key={url + i} style={{ position: 'relative', width: 90, height: 90, borderRadius: 8, overflow: 'hidden', border: i === 0 ? '2.5px solid #C4705A' : '1.5px solid #EDE8E3', flexShrink: 0 }}>
              <img
                src={url.startsWith('http') ? url : `${API_BASE}${url}`}
                alt={`Product ${i + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={e => { e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90"><rect width="90" height="90" fill="%23f3f4f6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="24">🖼</text></svg>'; }}
              />
              {/* Cover badge */}
              {i === 0 && (
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(196,112,90,0.85)', color: '#fff', fontSize: 9, fontWeight: 700, textAlign: 'center', padding: '2px 0', letterSpacing: '0.05em' }}>
                  COVER
                </div>
              )}
              {/* Controls */}
              <div style={{ position: 'absolute', top: 3, right: 3, display: 'flex', gap: 3 }}>
                {i > 0 && (
                  <button onClick={() => moveImage(i, i - 1)} title="Move left"
                    style={{ width: 20, height: 20, borderRadius: 4, background: 'rgba(255,255,255,0.9)', border: 'none', cursor: 'pointer', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
                )}
                <button onClick={() => removeImage(i)} title="Remove"
                  style={{ width: 20, height: 20, borderRadius: 4, background: 'rgba(185,28,28,0.85)', border: 'none', cursor: 'pointer', color: '#fff', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ImageUploader;