import { Link } from "react-router-dom";

export default function Categories({ categories = [] }) {
  if (!categories.length) return null;

  return (
    <div className="category-grid">
      {categories.map((category) => (
        <Link
          key={category._id}
          to={`/shop/${encodeURIComponent(category.name)}`}
          className="category-card"
        >
          {category.image && (
            <img src={category.image} alt={category.name} />
          )}
          <h3>{category.name}</h3>
        </Link>
      ))}
    </div>
  );
}
