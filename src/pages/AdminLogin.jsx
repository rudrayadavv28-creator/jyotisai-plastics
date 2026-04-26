import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../store/dataStore';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await loginUser(username, password, true); // isAdminLogin = true
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container py-20 flex justify-center items-center min-h-[60vh]">
      <div className="glass-panel" style={{ maxWidth: '400px', width: '100%', borderTop: '4px solid var(--accent)' }}>
        <h2 className="text-center mb-6" style={{ color: 'var(--accent)' }}>Secure Admin Login</h2>
        
        {error && <div className="mb-4 text-center" style={{ color: 'var(--danger)', padding: '0.5rem', background: '#fce8e6', borderRadius: '4px' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Admin Username</label>
            <input 
              type="text" 
              className="form-control" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required 
              placeholder="Enter admin username"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Admin Password</label>
            <input 
              type="password" 
              className="form-control" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              placeholder="Enter admin password"
            />
          </div>
          <button type="submit" className="btn btn-accent w-full mt-4">
            Login to Admin Panel
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
