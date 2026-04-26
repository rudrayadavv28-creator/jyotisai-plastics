import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { loginUser, registerUser } from '../store/dataStore';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (isLogin) {
        const user = await loginUser(username, password);
        if (user.role === 'admin') {
          setError('Admins must log in through the Admin Portal.');
          // In a real app we might logout here, but we will just show the error.
        } else {
          navigate('/enquiry');
        }
      } else {
        // Register
        if (username.length < 3 || password.length < 5) {
          setError('Username must be 3+ chars and password 5+ chars');
          return;
        }
        await registerUser(username, password);
        navigate('/enquiry');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container py-20 flex justify-center items-center min-h-[60vh]">
      <div className="glass-panel" style={{ maxWidth: '400px', width: '100%' }}>
        <h2 className="text-center mb-6">{isLogin ? 'Welcome Back' : 'Create an Account'}</h2>
        
        {error && <div className="mb-4 text-center" style={{ color: 'var(--danger)', padding: '0.5rem', background: '#fce8e6', borderRadius: '4px' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input 
              type="text" 
              className="form-control" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required 
              placeholder="Enter your username"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-control" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              placeholder="Enter your password"
            />
          </div>
          <button type="submit" className="btn btn-primary w-full mt-4">
            {isLogin ? 'Login' : 'Register'}
          </button>
        </form>

        <div className="text-center mt-6">
          <button 
            className="btn btn-secondary w-full"
            style={{ fontSize: '0.9rem' }}
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
          >
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
