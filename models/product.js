import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: "Brand" },
    price: { type: Number, required: true, default: 0 },
    weight: { type: Number, default: 0 },
    productType: { type: String, default: "" },
    description: { type: String, default: "" },
    images: { type: [String], default: [] },
    stock: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

export default Product;

