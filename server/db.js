import { createClient } from '@libsql/client';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'database.sqlite');
const url = process.env.TURSO_DATABASE_URL || `file:${dbPath}`;
const authToken = process.env.TURSO_AUTH_TOKEN;

const db = createClient({
  url,
  authToken
});

console.log(`Connected to Database at ${url}`);

const initDB = async () => {
  try {
    // Users Table
    await db.execute(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer'
    )`);

    // Categories Table
    await db.execute(`CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL
    )`);

    // Products Table
    await db.execute(`CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      size TEXT NOT NULL,
      price REAL NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      image TEXT,
      views INTEGER DEFAULT 0
    )`);

    // Add views column if it doesn't exist (fails silently if it does)
    try {
      await db.execute(`ALTER TABLE products ADD COLUMN views INTEGER DEFAULT 0`);
    } catch (e) {
      // Ignore error if column already exists
    }

    // Site Visits Table
    await db.execute(`CREATE TABLE IF NOT EXISTS site_visits (
      id TEXT PRIMARY KEY,
      visits INTEGER DEFAULT 0
    )`);

    // Initialize site visits counter if empty
    const visitCheck = await db.execute("SELECT COUNT(*) as count FROM site_visits");
    if (visitCheck.rows[0].count === 0 || visitCheck.rows[0].count === 0n) {
      await db.execute("INSERT INTO site_visits (id, visits) VALUES ('main', 0)");
    }

    // Enquiries Table
    await db.execute(`CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      username TEXT NOT NULL,
      customerName TEXT NOT NULL,
      companyName TEXT NOT NULL,
      contactNumber TEXT NOT NULL,
      location TEXT NOT NULL,
      message TEXT,
      status TEXT NOT NULL DEFAULT 'Pending',
      date TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id)
    )`);

    // Enquiry Items Table
    await db.execute(`CREATE TABLE IF NOT EXISTS enquiry_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      enquiryId TEXT NOT NULL,
      productId TEXT NOT NULL,
      name TEXT NOT NULL,
      size TEXT NOT NULL,
      qty INTEGER NOT NULL,
      FOREIGN KEY (enquiryId) REFERENCES enquiries(id),
      FOREIGN KEY (productId) REFERENCES products(id)
    )`);

    // Seed Admin User
    const adminCheck = await db.execute("SELECT * FROM users WHERE username = 'admin'");
    if (adminCheck.rows.length === 0) {
      const hashedPassword = await bcrypt.hash('password', 10);
      await db.execute({
        sql: "INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)",
        args: ['u1', 'admin', hashedPassword, 'admin']
      });
      console.log("Admin user created.");
    }

    // Seed Products
    const prodCheck = await db.execute("SELECT COUNT(*) as count FROM products");
    if (prodCheck.rows[0].count === 0 || prodCheck.rows[0].count === 0n) {
      const INITIAL_PRODUCTS = [
        { id: 'p1', name: 'Standard 50ml Bottle', size: '50ml', price: 5, category: '50ml', description: 'Standard blow molded bottle. Weight: 8g.', image: '/placeholder-50.png' },
        { id: 'p2', name: 'Premium 100ml Bottle', size: '100ml', price: 8, category: '100ml', description: 'High durability blow molded bottle. Weight: 12g.', image: '/placeholder-100.png' },
        { id: 'p3', name: 'Bulk 200ml Bottle', size: '200ml', price: 12, category: '200ml', description: 'Commercial grade non-transparent bottle. Weight: 20g.', image: '/placeholder-200.png' },
        { id: 'p4', name: 'Industrial 500ml Bottle', size: '500ml', price: 20, category: '500ml', description: 'Thick walled industrial plastic bottle. Weight: 45g.', image: '/placeholder-500.png' },
        { id: 'p5', name: 'Heavy Duty 1000ml Bottle', size: '1000ml', price: 35, category: '1000ml', description: 'Heavy duty blow molded container. Weight: 85g.', image: '/placeholder-1000.png' },
      ];
      for (const p of INITIAL_PRODUCTS) {
        await db.execute({
          sql: "INSERT INTO products (id, name, size, price, category, description, image) VALUES (?, ?, ?, ?, ?, ?, ?)",
          args: [p.id, p.name, p.size, p.price, p.category, p.description, p.image]
        });
      }
      console.log("Initial products seeded.");
    }

    // Seed Categories
    const catCheck = await db.execute("SELECT COUNT(*) as count FROM categories");
    if (catCheck.rows[0].count === 0 || catCheck.rows[0].count === 0n) {
      const INITIAL_CATEGORIES = ['20ml', '30ml', '50ml', '100ml', '200ml', '500ml', '1000ml'];
      for (const c of INITIAL_CATEGORIES) {
        await db.execute({
          sql: "INSERT INTO categories (id, name) VALUES (?, ?)",
          args: [Date.now().toString() + Math.random().toString(), c]
        });
      }
      console.log("Initial categories seeded.");
    }

  } catch (err) {
    console.error("Database Initialization Error:", err);
  }
};

initDB();

// Helper wrappers
export const query = async (sql, params = []) => {
  const result = await db.execute({ sql, args: params });
  return result.rows;
};

export const run = async (sql, params = []) => {
  await db.execute({ sql, args: params });
};

export const get = async (sql, params = []) => {
  const result = await db.execute({ sql, args: params });
  return result.rows[0] || undefined;
};

export default db;
