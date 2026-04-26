import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query, run, get } from './db.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key'; // In production, this goes in .env

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  next();
};

// --- AUTH ENDPOINTS ---
app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body;
  try {
    const existing = await get('SELECT id FROM users WHERE username = ?', [username]);
    if (existing) return res.status(400).json({ error: 'Username already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const id = Date.now().toString();
    await run('INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)', [id, username, hashedPassword, 'customer']);
    
    const token = jwt.sign({ id, username, role: 'customer' }, JWT_SECRET);
    res.json({ token, user: { id, username, role: 'customer' } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password, isAdminLogin } = req.body;
  try {
    const user = await get('SELECT * FROM users WHERE username = ?', [username]);
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    if (isAdminLogin && user.role !== 'admin') {
       return res.status(400).json({ error: 'Invalid admin credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await query('SELECT id, username, role FROM users');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- PRODUCT ENDPOINTS ---
app.get('/api/products', async (req, res) => {
  try {
    const products = await query('SELECT * FROM products');
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/products', authenticateToken, requireAdmin, async (req, res) => {
  const { id, name, size, price, category, description, image } = req.body;
  try {
    await run('INSERT INTO products (id, name, size, price, category, description, image) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, name, size, price, category, description, image]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/products/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, size, price, category, description, image } = req.body;
  try {
    await run('UPDATE products SET name=?, size=?, price=?, category=?, description=?, image=? WHERE id=?',
      [name, size, price, category, description, image, id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/products/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    await run('DELETE FROM products WHERE id=?', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- ENQUIRY ENDPOINTS ---
app.get('/api/enquiries', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const enquiries = await query('SELECT * FROM enquiries ORDER BY date DESC');
    for (let enq of enquiries) {
      enq.items = await query('SELECT * FROM enquiry_items WHERE enquiryId = ?', [enq.id]);
    }
    res.json(enquiries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/enquiries', authenticateToken, async (req, res) => {
  const { id, date, customerName, companyName, contactNumber, location, message, items } = req.body;
  const userId = req.user.id;
  const username = req.user.username;
  
  try {
    await run('INSERT INTO enquiries (id, userId, username, customerName, companyName, contactNumber, location, message, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, userId, username, customerName, companyName, contactNumber, location, message, date]);
    
    for (let item of items) {
      await run('INSERT INTO enquiry_items (enquiryId, productId, name, size, qty) VALUES (?, ?, ?, ?, ?)',
        [id, item.id, item.name, item.size, item.qty]);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/enquiries/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await run('UPDATE enquiries SET status=? WHERE id=?', [status, id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- CATEGORY ENDPOINTS ---
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await query('SELECT * FROM categories');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/categories', authenticateToken, requireAdmin, async (req, res) => {
  const { name } = req.body;
  try {
    const id = Date.now().toString();
    await run('INSERT INTO categories (id, name) VALUES (?, ?)', [id, name]);
    res.status(201).json({ id, name });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/categories/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await run('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- ANALYTICS ENDPOINTS ---
app.post('/api/analytics/visit', async (req, res) => {
  try {
    await run("UPDATE site_visits SET visits = visits + 1 WHERE id = 'main'");
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/products/:id/view', async (req, res) => {
  try {
    await run('UPDATE products SET views = views + 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/analytics', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const visitRow = await get("SELECT visits FROM site_visits WHERE id = 'main'");
    const totalVisits = visitRow ? visitRow.visits : 0;
    
    const topProducts = await query('SELECT id, name, category, image, views FROM products ORDER BY views DESC LIMIT 10');
    
    res.json({ totalVisits, topProducts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- PRODUCTION STATIC FILES ---
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
  app.get('/*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
