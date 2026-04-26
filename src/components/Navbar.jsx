import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Milk, LogOut, User } from 'lucide-react';
import { getCurrentUser, logoutUser } from '../store/dataStore';

const Navbar = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container flex justify-between items-center">
        <Link to="/" className="nav-brand">
          <Milk size={28} />
          <span>JyotiSai Plastics</span>
        </Link>
        <div className="nav-links flex items-center">
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          
          {user ? (
            <>
              {user.role === 'admin' ? (
                <Link to="/admin">Admin Panel</Link>
              ) : (
                <Link to="/enquiry">New Enquiry</Link>
              )}
              <button onClick={handleLogout} className="btn btn-secondary ml-4" style={{ marginLeft: '1rem', padding: '0.5rem 1rem' }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-4 ml-8">
              <Link to="/login" className="btn btn-primary">
                <User size={16} /> Customer Login
              </Link>
              <Link to="/admin-login" className="btn btn-secondary">
                Admin Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
