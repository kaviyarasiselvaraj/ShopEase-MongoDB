
require("dotenv").config({
  path: require("path").join(__dirname, ".env")
});

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const Product = require("./models/Product");
const Counter = require("./models/Counter");

const seedProducts = async () => {
  try {
    // Connect to MongoDB Atlas
    await connectDB();

    // Original ShopEase products.js path
    const oldProductsPath = path.resolve(
      __dirname,
      "../../ShopEase/frontend/src/products.js"
    );

    // Check whether original product file exists
    if (!fs.existsSync(oldProductsPath)) {
      throw new Error("Original products.js file not found!");
    }

    // Read original product data
    const source = fs.readFileSync(oldProductsPath, "utf8");

    // Import original JavaScript product array
    const dataUrl =
      "data:text/javascript;base64," +
      Buffer.from(source).toString("base64");

    const imported = await import(dataUrl);
    const products = imported.default;

    if (!Array.isArray(products) || products.length === 0) {
      throw new Error("No products found in original project!");
    }

    console.log(`Found ${products.length} products in original ShopEase.`);

    // Check existing products to avoid duplicates
    const existingCount = await Product.countDocuments();

    if (existingCount > 0) {
      console.log(
        `MongoDB already contains ${existingCount} products.`
      );
      console.log("Product import skipped to avoid duplicates.");
      return;
    }

    // Insert products into MongoDB
    await Product.insertMany(products);

    // Find highest product ID
    const highestId = Math.max(...products.map((p) => p.id));

    // Update product ID counter
    await Counter.findOneAndUpdate(
      { name: "productId" },
      { $max: { seq: highestId } },
      { upsert: true, new: true }
    );

    console.log(
      `${products.length} products imported successfully into MongoDB!`
    );

  } catch (error) {
    console.error("Product Import Error:", error.message);

  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
};

seedProducts();
