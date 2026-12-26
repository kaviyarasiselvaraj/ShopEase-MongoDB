const express = require("express");

const Product = require("../models/Product");
const Counter = require("../models/Counter");

const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

// GET ALL PRODUCTS
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({ id: -1 });

    res.json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    console.error("Fetch Products Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch products"
    });
  }
});

// GET SINGLE PRODUCT
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findOne({
      id: Number(req.params.id)
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      product
    });

  } catch (error) {
    console.error("Fetch Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch product"
    });
  }
});

// ADD PRODUCT (ADMIN ONLY)
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const {
      name,
      category,
      subCategory,
      price,
      oldPrice,
      rating,
      image,
      description,
      colors,
      sizes,
      stock,
      tag
    } = req.body;

    if (!name || !category || price === undefined || price === null) {
      return res.status(400).json({
        success: false,
        message: "Name, category and price are required"
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product price"
      });
    }

    const counter = await Counter.findOneAndUpdate(
      { name: "productId" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    const product = await Product.create({
      id: counter.seq,
      name,
      category,
      subCategory: subCategory || "",
      price: Number(price),
      oldPrice: Number(oldPrice) || 0,
      rating: Number(rating) || 0,
      image: image || "",
      description: description || "",
      colors: Array.isArray(colors) ? colors : [],
      sizes: Array.isArray(sizes) ? sizes : [],
      stock: Number(stock) || 0,
      tag: tag || ""
    });

    res.status(201).json({
      success: true,
      message: "Product added successfully",
      productId: product.id
    });

  } catch (error) {
    console.error("Add Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to add product"
    });
  }
});

// UPDATE PRODUCT (ADMIN ONLY)
router.put("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "category",
      "subCategory",
      "price",
      "oldPrice",
      "rating",
      "image",
      "description",
      "colors",
      "sizes",
      "stock",
      "tag"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const product = await Product.findOneAndUpdate(
      { id: Number(req.params.id) },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      message: "Product updated successfully"
    });

  } catch (error) {
    console.error("Update Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update product"
    });
  }
});

// DELETE PRODUCT (ADMIN ONLY)
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({
      id: Number(req.params.id)
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    console.error("Delete Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete product"
    });
  }
});

module.exports = router;