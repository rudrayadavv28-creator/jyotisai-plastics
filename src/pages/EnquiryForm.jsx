import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getProducts, createEnquiry } from '../store/dataStore';
import { ShoppingCart, CheckCircle, Plus, Minus, Trash2 } from 'lucide-react';
import { INDIAN_CITIES } from '../utils/cities';

const EnquiryForm = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate('/login');
    } else {
      setUser(currentUser);
      getProducts().then(setProducts).catch(console.error);
    }
  }, [navigate]);

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, qty: item.qty + 100 } : item));
    } else {
      setCart([...cart, { ...product, qty: 100 }]); // Default MOQ 100
    }
  };

  const updateQty = (id, delta) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = Math.max(100, Number(item.qty) + delta);
        return { ...item, qty: newQty };
      }
      return item;
    }));
  };

  const setExactQty = (id, val) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        return { ...item, qty: val === '' ? '' : Number(val) };
      }
      return item;
    }));
  };

  const handleQtyBlur = (id) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        return { ...item, qty: Math.max(100, Number(item.qty) || 100) };
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (cart.length === 0) {
      alert("Please add at least one product to your enquiry list before submitting.");
      return;
    }

    const newEnquiry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      customerName,
      companyName,
      contactNumber,
      location,
      items: cart,
      message
    };

    try {
      await createEnquiry(newEnquiry);
      setSubmitted(true);
      setCart([]);
      setCustomerName('');
      setCompanyName('');
      setContactNumber('');
      setLocation('');
      setMessage('');
    } catch (err) {
      alert("Failed to submit enquiry: " + err.message);
    }
  };

  if (!user) return null;

  if (submitted) {
    return (
      <div className="container py-20 text-center">
        <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <CheckCircle size={64} color="var(--success)" style={{ margin: '0 auto 1.5rem' }} />
          <h2>Enquiry Submitted Successfully!</h2>
          <p className="text-muted mt-4">
            Thank you, {user.username}. Our sales team will review your enquiry and get back to you shortly with a formal quote.
          </p>
          <button onClick={() => setSubmitted(false)} className="btn btn-primary mt-8">
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <h1 className="mb-8">Request a Quote</h1>
      
      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Left: Product Selection */}
        <div>
          <div className="glass-panel mb-8">
            <h3 className="mb-4">Select Products</h3>
            <div className="grid grid-cols-2 gap-4">
              {products.map(p => (
                <div key={p.id} className="card p-4 flex justify-between items-center" style={{ flexDirection: 'row' }}>
                  <div>
                    <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{p.name}</h4>
                    <span className="text-muted text-sm">{p.size}</span>
                  </div>
                  <button onClick={() => addToCart(p)} className="btn btn-accent" style={{ padding: '0.5rem' }}>
                    <Plus size={16} /> Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Cart & Form */}
        <div>
          <div className="glass-panel sticky" style={{ top: '100px' }}>
            <h3 className="mb-4 flex items-center gap-2"><ShoppingCart size={20}/> Your Enquiry List</h3>
            
            {cart.length === 0 ? (
              <p className="text-muted mb-4">No products selected yet.</p>
            ) : (
              <div className="mb-6">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center mb-3 p-3 bg-white border" style={{ borderRadius: '8px' }}>
                    <div style={{ flex: 1 }}>
                      <p className="font-semibold" style={{ fontSize: '0.9rem' }}>{item.name}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <button type="button" onClick={() => updateQty(item.id, -100)} className="btn btn-secondary" style={{ padding: '0.2rem' }}><Minus size={14}/></button>
                        <input 
                          type="number" 
                          value={item.qty} 
                          onChange={(e) => setExactQty(item.id, e.target.value)} 
                          onBlur={() => handleQtyBlur(item.id)}
                          className="form-control" 
                          style={{ width: '80px', textAlign: 'center', padding: '0.2rem', height: '30px' }} 
                        />
                        <button type="button" onClick={() => updateQty(item.id, 100)} className="btn btn-secondary" style={{ padding: '0.2rem' }}><Plus size={14}/></button>
                      </div>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="btn btn-danger" style={{ padding: '0.5rem' }}><Trash2 size={16}/></button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group mb-4">
                <label className="form-label">Customer Name *</label>
                <input type="text" className="form-control" value={customerName} onChange={e => setCustomerName(e.target.value)} required />
              </div>
              <div className="form-group mb-4">
                <label className="form-label">Company Name *</label>
                <input type="text" className="form-control" value={companyName} onChange={e => setCompanyName(e.target.value)} required />
              </div>
              <div className="form-group mb-4">
                <label className="form-label">Contact Number *</label>
                <input type="tel" className="form-control" value={contactNumber} onChange={e => setContactNumber(e.target.value)} required />
              </div>
              <div className="form-group mb-4">
                <label className="form-label">Company Location *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={location} 
                  onChange={e => setLocation(e.target.value)} 
                  list="india-cities"
                  placeholder="Select or type your city"
                  required 
                />
                <datalist id="india-cities">
                  {INDIAN_CITIES.map(city => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
              </div>
              <div className="form-group">
                <label className="form-label">Additional Requirements / Message</label>
                <textarea 
                  className="form-control" 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about any specific requirements..."
                ></textarea>
              </div>
              <button 
                type="submit" 
                className="btn btn-primary w-full"
              >
                Submit Enquiry
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnquiryForm;
