const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      unique: true,
      required: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true
    },

    subCategory: {
      type: String,
      default: ""
    },

    price: {
      type: Number,
      required: true
    },

    oldPrice: {
      type: Number,
      default: 0
    },

    rating: {
      type: Number,
      default: 0
    },

    image: {
      type: String,
      default: ""
    },

    description: {
      type: String,
      default: ""
    },

    colors: {
      type: [String],
      default: []
    },

    sizes: {
      type: [String],
      default: []
    },

    stock: {
      type: Number,
      default: 0
    },

    tag: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Product", productSchema);