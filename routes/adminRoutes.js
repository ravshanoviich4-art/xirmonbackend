import express from "express";
import Brand from "../models/Brand.js";
import Product from "../models/product.js";

const router = express.Router();

// POST /api/admins - create admin (dummy)
router.post("/", (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: "Name va email kerak!" });
  }

  res.status(201).json({
    message: "Admin muvaffaqiyatli yaratildi ✅",
    admin: { name, email },
  });
});

// GET /api/admins - dummy list
router.get("/", (req, res) => {
  res.json([
    { id: 1, name: "Ibrohim", email: "ibrohim@example.com" },
    { id: 2, name: "Ravshan", email: "ravshan@example.com" },
  ]);
});

// DEV: Seed sample brands and products (safe to call in local/dev only)
router.post('/seed', async (req, res) => {
  try {
    const existingBrands = await Brand.countDocuments();
    const existingProducts = await Product.countDocuments();

    if (existingBrands > 0 || existingProducts > 0) {
      return res.json({ success: true, message: 'Already have data', brands: existingBrands, products: existingProducts });
    }

    const brandsData = [
      { name: 'Coca-Cola', description: 'Beverage', logo: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/Coca-Cola_logo.svg' },
      { name: 'Pepsi', description: 'Beverage', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Pepsi_logo_2014.svg' },
      { name: 'Lays', description: 'Snacks', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Lay%27s_logo_2019.svg' },
    ];

    const createdBrands = await Brand.insertMany(brandsData);

    // Only seed brands to avoid product model validation differences across environments
    res.json({ success: true, message: 'Seeded demo brands only', brands: createdBrands.length, products: 0 });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Seed failed', error: err.message });
  }
});

export default router;

// DEV: Clear all brands and products (useful to remove seeded/demo data)
// NOTE: This route is intentionally destructive and disabled in production.
router.post('/clear', async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ success: false, message: 'Forbidden in production' });
    }

    await Product.deleteMany({});
    await Brand.deleteMany({});

    res.json({ success: true, message: 'All brands and products cleared' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Clear failed', error: err.message });
  }
});

// DEV: Clear only known demo/seeded brands (and their products)
// This removes brands whose names match the demo list in data/brands.js
router.post('/clear-demo', async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ success: false, message: 'Forbidden in production' });
    }

    // list taken from backend/data/brands.js
    const demoNames = ['Coca-Cola', 'Pepsi', 'Lays', 'Ermak'];

    // find demo brands
    const demoBrands = await Brand.find({ name: { $in: demoNames } });
    const demoIds = demoBrands.map((b) => b._id);

    // delete products that reference these brands
    const deletedProducts = await Product.deleteMany({ brand: { $in: demoIds } });

    // delete the demo brands
    const deletedBrands = await Brand.deleteMany({ _id: { $in: demoIds } });

    res.json({
      success: true,
      message: 'Demo brands and related products removed',
      brandsRemoved: deletedBrands.deletedCount ?? deletedBrands.n ?? 0,
      productsRemoved: deletedProducts.deletedCount ?? deletedProducts.n ?? 0,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Clear demo failed', error: err.message });
  }
});

// DEV: DB info (which database mongoose is connected to and simple counts)
router.get('/db-info', async (req, res) => {
  try {
    if (!global.mongoose || !global.mongoose.connection) {
      // try importing mongoose
      const mongoose = await import('mongoose');
      global.mongoose = mongoose.default || mongoose;
    }
    const mongoose = global.mongoose;
    const conn = mongoose.connection;
    const dbName = conn?.name || (conn?.db && conn.db.databaseName) || 'unknown';

    const brandCount = await Brand.countDocuments();
    const productCount = await Product.countDocuments();

    res.json({ success: true, dbName, brandCount, productCount });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get DB info', error: err.message });
  }
});

// DEV: list users (safe for local/dev only)
router.get('/users', async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') return res.status(403).json({ success: false, message: 'Forbidden in production' });
    const users = await (await import('../models/User.js')).default.find().select('-password');
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to list users', error: err.message });
  }
});
