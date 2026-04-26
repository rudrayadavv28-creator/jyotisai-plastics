import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { getProducts } from '../store/dataStore';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('All');

  useEffect(() => {
    getProducts().then(setProducts).catch(console.error);
  }, []);

  const dynamicCategories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];

  const filteredProducts = activeTab === 'All' 
    ? products 
    : products.filter(p => p.category === activeTab);

  return (
    <div className="container py-12">
      <div className="text-center mb-8">
        <h1>Product Catalog</h1>
        <p className="text-muted">Browse our extensive range of high-quality molded bottles.</p>
      </div>

      <div className="tabs justify-center mb-8">
        {dynamicCategories.map(cat => (
          <button 
            key={cat} 
            className={`tab ${activeTab === cat ? 'active' : ''}`}
            onClick={() => setActiveTab(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-12 glass-panel">
          <h3>No products found in this category.</h3>
          <p className="text-muted">Please try another category or check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-8">
          {filteredProducts.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              actionButton={
                <Link to="/enquiry" className="btn btn-primary w-full" style={{ fontSize: '0.9rem', padding: '0.5rem' }}>
                  Enquire Now
                </Link>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;
