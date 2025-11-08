import express from "express";
import multer from "multer";
import path from "path";
import Brand from "../models/Brand.js";

const router = express.Router();

// Multer setup - store uploads in /uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(process.cwd(), "uploads")),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "-")),
});
const upload = multer({ storage });

// GET /api/brands - list
router.get("/", async (req, res) => {
  try {
    const brands = await Brand.find().sort({ createdAt: -1 });
    res.json({ success: true, data: brands });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// GET /api/brands/:id - get single brand
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const brand = await Brand.findById(id);
    if (!brand) return res.status(404).json({ success: false, message: 'Brand not found' });
    res.json({ success: true, data: brand });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// POST /api/brands - create (accepts multipart/form-data with 'logo')
router.post("/", upload.single("logo"), async (req, res) => {
  try {
    const { name, description } = req.body;
    const logoPath = req.file ? `/uploads/${req.file.filename}` : req.body.logo || "";

    const brand = new Brand({ name, description, logo: logoPath });
    await brand.save();
    res.status(201).json({ success: true, data: brand });
  } catch (err) {
    res.status(400).json({ success: false, message: "Bad request", error: err.message });
  }
});

// PUT /api/brands/:id - update
router.put("/:id", upload.single("logo"), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const update = { name, description };
    if (req.file) update.logo = `/uploads/${req.file.filename}`;

    const updated = await Brand.findByIdAndUpdate(id, update, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: "Brand not found" });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: "Bad request", error: err.message });
  }
});

// DELETE /api/brands/:id
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Brand.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "Brand not found" });
    res.json({ success: true, data: { message: "Brand deleted" } });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

export default router;
