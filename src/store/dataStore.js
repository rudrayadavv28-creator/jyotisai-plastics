// API Data Store wrapping fetch calls to the new Node.js Backend
const API_URL = import.meta.env.PROD ? '/api' : 'http://localhost:3001/api';

const getHeaders = () => {
  const token = localStorage.getItem('pb_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const loginUser = async (username, password, isAdminLogin = false) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, isAdminLogin })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Login failed');
  }
  const data = await res.json();
  localStorage.setItem('pb_token', data.token);
  localStorage.setItem('pb_current_user', JSON.stringify(data.user));
  return data.user;
};

export const registerUser = async (username, password) => {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Registration failed');
  }
  const data = await res.json();
  localStorage.setItem('pb_token', data.token);
  localStorage.setItem('pb_current_user', JSON.stringify(data.user));
  return data.user;
};

export const logoutUser = () => {
  localStorage.removeItem('pb_token');
  localStorage.removeItem('pb_current_user');
};

export const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem('pb_current_user') || 'null');
  } catch {
    return null;
  }
};

export const getProducts = async () => {
  const res = await fetch(`${API_URL}/products`);
  if (!res.ok) throw new Error('Failed to fetch products');
  return res.json();
};

export const createProduct = async (product) => {
  const res = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(product)
  });
  if (!res.ok) throw new Error('Failed to create product');
  return res.json();
};

export const updateProduct = async (id, product) => {
  const res = await fetch(`${API_URL}/products/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(product)
  });
  if (!res.ok) throw new Error('Failed to update product');
  return res.json();
};

export const deleteProduct = async (id) => {
  const res = await fetch(`${API_URL}/products/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete product');
  return res.json();
};

export const getEnquiries = async () => {
  const res = await fetch(`${API_URL}/enquiries`, {
    headers: getHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch enquiries');
  return res.json();
};

export const createEnquiry = async (enquiry) => {
  const res = await fetch(`${API_URL}/enquiries`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(enquiry)
  });
  if (!res.ok) throw new Error('Failed to create enquiry');
  return res.json();
};

export const updateEnquiryStatus = async (id, status) => {
  const res = await fetch(`${API_URL}/enquiries/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ status })
  });
  if (!res.ok) throw new Error('Failed to update enquiry status');
  return res.json();
};

export const getUsers = async () => {
  const res = await fetch(`${API_URL}/users`, {
    headers: getHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch users');
  return res.json();
};

export const getCategories = async () => {
  const res = await fetch(`${API_URL}/categories`);
  if (!res.ok) throw new Error('Failed to fetch categories');
  return res.json();
};

export const createCategory = async (name) => {
  const res = await fetch(`${API_URL}/categories`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ name })
  });
  if (!res.ok) throw new Error('Failed to create category');
  return res.json();
};

export const deleteCategory = async (id) => {
  const res = await fetch(`${API_URL}/categories/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete category');
  return res.json();
};

export const trackSiteVisit = async () => {
  try {
    await fetch(`${API_URL}/analytics/visit`, { method: 'POST' });
  } catch (error) {
    console.error('Failed to track site visit:', error);
  }
};

export const trackProductView = async (id) => {
  try {
    await fetch(`${API_URL}/products/${id}/view`, { method: 'POST' });
  } catch (error) {
    console.error('Failed to track product view:', error);
  }
};

export const getAnalytics = async () => {
  const res = await fetch(`${API_URL}/analytics`, {
    headers: getHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch analytics');
  return res.json();
};
