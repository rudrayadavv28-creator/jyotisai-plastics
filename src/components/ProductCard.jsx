import React from 'react';
import { PackageSearch } from 'lucide-react';
import { trackProductView } from '../store/dataStore';

const ProductCard = ({ product, actionButton }) => {
  const handleView = () => {
    trackProductView(product.id);
  };

  return (
    <div className="card" onClick={handleView} style={{ cursor: 'pointer' }}>
      <div className="image-placeholder">
        {product.image ? (
          <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <PackageSearch size={64} opacity={0.2} />
        )}
      </div>
      <div className="p-4 flex flex-col justify-between" style={{ flexGrow: 1 }}>
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="badge">{product.category}</span>
          </div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{product.name}</h3>
          <p className="text-muted" style={{ fontSize: '0.875rem', marginBottom: '1rem', whiteSpace: 'pre-wrap' }}>
            {product.description || `High-quality non-transparent molded plastic bottle. Capacity: ${product.size}.`}
          </p>
        </div>
        {actionButton && (
          <div className="mt-4">
            {actionButton}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
