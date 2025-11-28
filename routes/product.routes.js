import express from "express";
import Product from "../models/product.model.js";

const router = express.Router();

/* 🟢 GET all products */
router.get("/", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    console.error("❌ Error fetching products:", err);
    res.status(500).json({ message: "Server error fetching products." });
  }
});

/* 🟢 GET single product by ID */
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product)
      return res.status(404).json({ message: "Product not found." });
    res.json(product);
  } catch (err) {
    console.error("❌ Error fetching product:", err);
    res.status(500).json({ message: "Server error fetching product." });
  }
});

/* 🟡 POST create new product */
router.post("/", async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    console.error("❌ Error adding product:", err);
    res.status(400).json({ message: "Error adding product." });
  }
});

/* 🟠 PUT update product */
router.put("/:id", async (req, res) => {
  try {
    const updatedProduct = await Product.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true }
    );
    if (!updatedProduct)
      return res.status(404).json({ message: "Product not found." });
    res.json(updatedProduct);
  } catch (err) {
    console.error("❌ Error updating product:", err);
    res.status(400).json({ message: "Error updating product." });
  }
});

/* 🔴 DELETE product */
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Product.findOneAndDelete({ id: req.params.id });
    if (!deleted)
      return res.status(404).json({ message: "Product not found." });
    res.json({ message: "Product deleted successfully." });
  } catch (err) {
    console.error("❌ Error deleting product:", err);
    res.status(400).json({ message: "Error deleting product." });
  }
});

/* 🟢 POST /api/products/bulk - Insert multiple products at once */
router.post("/bulk", async (req, res) => {
  try {
    const products = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "❌ Please send an array of products." });
    }

    // Optional: Clear existing products before inserting (use only if needed)
    // await Product.deleteMany({});

    const result = await Product.insertMany(products);
    res.status(201).json({
      message: `✅ ${result.length} products inserted successfully!`,
      count: result.length
    });
  } catch (err) {
    console.error("❌ Bulk insert error:", err);
    res.status(500).json({ message: "❌ Server error during bulk insert.", error: err });
  }
});


export default router;
