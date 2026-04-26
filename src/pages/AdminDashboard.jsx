import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getProducts, createProduct, updateProduct, deleteProduct, getEnquiries, updateEnquiryStatus, getUsers, getCategories, createCategory, deleteCategory, getAnalytics } from '../store/dataStore';
import { Plus, Edit2, Trash2, Package, Mailbox, Users, Tags, BarChart } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('inventory');
  
  useEffect(() => {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
      navigate('/login');
    }
  }, [navigate]);

  return (
    <div className="container py-12">
      <h1 className="mb-8">Admin Dashboard</h1>
      
      <div className="tabs mb-8">
        <button 
          className={`tab flex items-center gap-2 ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          <Package size={18} /> Inventory Management
        </button>
        <button 
          className={`tab flex items-center gap-2 ${activeTab === 'enquiries' ? 'active' : ''}`}
          onClick={() => setActiveTab('enquiries')}
        >
          <Mailbox size={18} /> Customer Enquiries
        </button>
        <button 
          className={`tab flex items-center gap-2 ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={18} /> Registered Users
        </button>
        <button 
          className={`tab flex items-center gap-2 ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <Tags size={18} /> Categories
        </button>
        <button 
          className={`tab flex items-center gap-2 ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <BarChart size={18} /> Analytics
        </button>
      </div>

      {activeTab === 'inventory' && <AdminInventory />}
      {activeTab === 'enquiries' && <AdminEnquiries />}
      {activeTab === 'users' && <AdminUsers />}
      {activeTab === 'categories' && <AdminCategories />}
      {activeTab === 'analytics' && <AdminAnalytics />}
    </div>
  );
};

const AdminInventory = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  
  // Form state
  const [name, setName] = useState('');
  const [size, setSize] = useState('50ml');
  const [category, setCategory] = useState('50ml');
  const [description, setDescription] = useState('');
  const [imageBase64, setImageBase64] = useState('');

  useEffect(() => {
    getProducts().then(setProducts).catch(console.error);
    getCategories().then(cats => {
      setCategories(cats);
      if (cats.length > 0) setCategory(cats[0].name);
    }).catch(console.error);
  }, []);

  const resetForm = () => {
    setName('');
    setSize('50ml');
    setCategory('50ml');
    setDescription('');
    setImageBase64('');
    setIsEditing(false);
    setCurrentProduct(null);
  };

  const handleEdit = (p) => {
    setIsEditing(true);
    setCurrentProduct(p);
    setName(p.name);
    setSize(p.size);
    setCategory(p.category);
    setDescription(p.description || '');
    setImageBase64('');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageBase64(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        setProducts(products.filter(p => p.id !== id));
      } catch (err) {
        alert("Failed to delete: " + err.message);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalImage = imageBase64 || (isEditing ? currentProduct.image : `/placeholder-${size.replace('ml', '')}.png`);
    
    try {
      if (isEditing) {
        const updated = { id: currentProduct.id, name, size, price: 0, category, description, image: finalImage };
        await updateProduct(updated.id, updated);
        setProducts(products.map(p => p.id === currentProduct.id ? updated : p));
      } else {
        const newProduct = {
          id: Date.now().toString(),
          name,
          size,
          price: 0,
          category,
          description,
          image: finalImage
        };
        await createProduct(newProduct);
        setProducts([...products, newProduct]);
      }
      resetForm();
    } catch (err) {
      alert("Failed to save product: " + err.message);
    }
  };

  return (
    <div className="grid" style={{ gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
      <div className="glass-panel" style={{ alignSelf: 'start' }}>
        <h3 className="mb-4">{isEditing ? 'Edit Product' : 'Add New Product'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Product Name</label>
            <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-control" value={category} onChange={(e) => { setCategory(e.target.value); setSize(e.target.value); }} required>
              {categories.map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Description / Extra Info (e.g. Weight)</label>
            <textarea className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter weight, material, or other details..."></textarea>
          </div>
          <div className="form-group">
            <label className="form-label">Product Image (Optional)</label>
            <input type="file" accept="image/*" className="form-control" onChange={handleImageUpload} />
            {imageBase64 && <img src={imageBase64} alt="Preview" style={{ width: '80px', height: '80px', objectFit: 'cover', marginTop: '10px', borderRadius: '8px' }} />}
            {!imageBase64 && isEditing && currentProduct?.image && <img src={currentProduct.image} alt="Current" style={{ width: '80px', height: '80px', objectFit: 'cover', marginTop: '10px', borderRadius: '8px' }} />}
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary flex-1">{isEditing ? 'Update' : 'Add'}</button>
            {isEditing && <button type="button" onClick={resetForm} className="btn btn-secondary">Cancel</button>}
          </div>
        </form>
      </div>

      <div className="glass-panel">
        <h3 className="mb-4">Current Inventory</h3>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>ID</th>
                <th>Name</th>
                <th>Size</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>
                    <img src={p.image} alt={p.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                  </td>
                  <td>{p.id}</td>
                  <td>{p.name}</td>
                  <td>{p.size}</td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(p)} className="btn btn-secondary" style={{ padding: '0.4rem' }}><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(p.id)} className="btn btn-danger" style={{ padding: '0.4rem' }}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">No products found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const AdminEnquiries = () => {
  const [enquiries, setEnquiries] = useState([]);

  useEffect(() => {
    getEnquiries().then(setEnquiries).catch(console.error);
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      await updateEnquiryStatus(id, newStatus);
      setEnquiries(enquiries.map(e => e.id === id ? { ...e, status: newStatus } : e));
    } catch (err) {
      alert("Failed to update status: " + err.message);
    }
  };

  return (
    <div className="glass-panel">
      <h3 className="mb-4">Recent Enquiries</h3>
      {enquiries.length === 0 ? (
        <p className="text-muted">No enquiries found.</p>
      ) : (
        <div className="grid gap-4">
          {enquiries.map(enq => (
            <div key={enq.id} className="card p-6" style={{ background: '#fdfdfd' }}>
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h4 style={{ margin: 0 }}>Enquiry #{enq.id.slice(-6)}</h4>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                    Date: {new Date(enq.date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-muted">Status:</span>
                  <select 
                    className="form-control" 
                    style={{ width: 'auto', padding: '0.4rem', border: `1px solid ${enq.status === 'Completed' ? 'var(--success)' : 'var(--accent)'}` }}
                    value={enq.status}
                    onChange={(e) => updateStatus(enq.id, e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="mb-4 bg-white p-4 border" style={{ borderRadius: '8px' }}>
                <h5 className="mb-2">Customer Details:</h5>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><strong>Name:</strong> {enq.customerName || enq.username}</div>
                  <div><strong>Company:</strong> {enq.companyName || 'N/A'}</div>
                  <div><strong>Contact:</strong> {enq.contactNumber || 'N/A'}</div>
                  <div><strong>Location:</strong> {enq.location || 'N/A'}</div>
                </div>
              </div>

              {enq.items && enq.items.length > 0 && (
                <div className="mb-4 bg-white p-4 border" style={{ borderRadius: '8px' }}>
                  <h5 className="mb-2">Requested Items:</h5>
                  <ul className="text-sm">
                    {enq.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between mb-1">
                        <span>{item.name} ({item.size})</span>
                        <span className="font-semibold">{item.qty} units</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {enq.message && (
                <div>
                  <h5 className="mb-1 text-sm">Message:</h5>
                  <p className="text-sm text-muted bg-white p-3 border" style={{ borderRadius: '4px' }}>{enq.message}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    getUsers().then(setUsers).catch(console.error);
  }, []);

  return (
    <div className="glass-panel">
      <h3 className="mb-4">Registered Users</h3>
      {users.length === 0 ? (
        <p className="text-muted">No users found.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>User ID</th>
                <th>Username</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td className="text-muted" style={{ fontSize: '0.85rem' }}>{u.id.slice(-8)}</td>
                  <td className="font-semibold">{u.username}</td>
                  <td>
                    <span style={{ 
                      padding: '0.2rem 0.5rem', 
                      borderRadius: '4px', 
                      fontSize: '0.85rem',
                      background: u.role === 'admin' ? '#e3f2fd' : '#f5f5f5',
                      color: u.role === 'admin' ? 'var(--accent)' : 'inherit'
                    }}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [newCatName, setNewCatName] = useState('');

  useEffect(() => {
    getCategories().then(setCategories).catch(console.error);
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      const added = await createCategory(newCatName);
      setCategories([...categories, added]);
      setNewCatName('');
    } catch (err) {
      alert("Failed to add category: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await deleteCategory(id);
        setCategories(categories.filter(c => c.id !== id));
      } catch (err) {
        alert("Failed to delete category: " + err.message);
      }
    }
  };

  return (
    <div className="grid" style={{ gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
      <div className="glass-panel" style={{ alignSelf: 'start' }}>
        <h3 className="mb-4">Add New Category</h3>
        <form onSubmit={handleAdd}>
          <div className="form-group">
            <label className="form-label">Category Name</label>
            <input 
              type="text" 
              className="form-control" 
              value={newCatName} 
              onChange={(e) => setNewCatName(e.target.value)} 
              required 
              placeholder="e.g. 50ml, 100ml, Sprayers" 
            />
          </div>
          <button type="submit" className="btn btn-primary w-full">Add Category</button>
        </form>
      </div>

      <div className="glass-panel">
        <h3 className="mb-4">Manage Categories</h3>
        {categories.length === 0 ? (
          <p className="text-muted">No categories found.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Category Name</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(c => (
                  <tr key={c.id}>
                    <td className="font-semibold">{c.name}</td>
                    <td>
                      <button onClick={() => handleDelete(c.id)} className="btn btn-danger" style={{ padding: '0.4rem' }}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const AdminAnalytics = () => {
  const [data, setData] = useState({ totalVisits: 0, topProducts: [] });

  useEffect(() => {
    getAnalytics().then(setData).catch(console.error);
  }, []);

  return (
    <div>
      <div className="grid grid-cols-3 gap-8 mb-8">
        <div className="card p-6 text-center" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', color: 'white' }}>
          <h3 style={{ color: 'white', marginBottom: '1rem' }}>Total Homepage Visits</h3>
          <p style={{ fontSize: '3rem', fontWeight: '800', margin: 0 }}>{data.totalVisits}</p>
        </div>
      </div>

      <div className="glass-panel">
        <h3 className="mb-4">Most Viewed Products</h3>
        {data.topProducts.length === 0 ? (
          <p className="text-muted">No products found.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Total Views / Clicks</th>
                </tr>
              </thead>
              <tbody>
                {data.topProducts.map((p, idx) => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-4">
                        <span style={{ fontWeight: 'bold', color: 'var(--text-muted)' }}>#{idx + 1}</span>
                        <img src={p.image} alt={p.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                        <span className="font-semibold">{p.name}</span>
                      </div>
                    </td>
                    <td><span className="badge">{p.category}</span></td>
                    <td style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--accent)' }}>{p.views}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
