import express from "express";
import path from "path";
import multer from "multer";
import Product from "../models/product.js";
import Brand from "../models/Brand.js";

const router = express.Router();

// Multer setup for images
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(process.cwd(), "uploads")),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "-")),
});
const upload = multer({ storage });

// GET /api/products - return products wrapped in ApiResponse and include brandName
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().populate("brand", "name").sort({ createdAt: -1 });
    const mapped = products.map((p) => ({
      ...p.toObject(),
      brandName: p.brand ? p.brand.name : undefined,
      images: p.images || (p.image ? [p.image] : []),
    }));
    res.json({ success: true, data: mapped });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// GET /api/products/:brandId - products for brand
router.get("/:brandId", async (req, res) => {
  try {
    const products = await Product.find({ brand: req.params.brandId }).populate("brand", "name");
    const mapped = products.map((p) => ({
      ...p.toObject(),
      brandName: p.brand ? p.brand.name : undefined,
      images: p.images || (p.image ? [p.image] : []),
    }));
    res.json({ success: true, data: mapped });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// POST /api/products - create product (multipart/form-data, images[])
router.post("/", upload.array("images", 8), async (req, res) => {
  try {
    const { name, brand, price, weight, productType, description } = req.body;

    const images = (req.files || []).map((f) => "/uploads/" + f.filename);

    // Determine brand id: 'brand' may be an ObjectId string or a plain brand name.
    let brandId = brand;

    const isObjectId = (val) => typeof val === 'string' && /^[0-9a-fA-F]{24}$/.test(val);

    // helper to escape regex
    const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    if (!isObjectId(brand)) {
      // normalize input: trim and collapse multiple spaces
      const normalized = (brand || '').toString().trim().replace(/\s+/g, ' ');
      // try to find existing brand case-insensitively
      const found = await Brand.findOne({ name: { $regex: `^${escapeRegex(normalized)}$`, $options: 'i' } });
      if (found) {
        brandId = found._id;
      } else {
        // create a new brand using normalized name
        const newBrand = new Brand({ name: normalized, description: '' });
        await newBrand.save();
        brandId = newBrand._id;
      }
    }

    const product = new Product({
      name,
      brand: brandId,
      price: price ? Number(price) : 0,
      weight: weight ? Number(weight) : 0,
      productType: productType || "",
      description: description || "",
      images,
    });

    await product.save();

    // populate brand name before returning
    await product.populate("brand", "name");

    const out = { ...product.toObject(), brandName: product.brand ? product.brand.name : undefined };

    res.status(201).json({ success: true, data: out });
  } catch (err) {
    res.status(400).json({ success: false, message: "Bad request", error: err.message });
  }
});

export default router;
