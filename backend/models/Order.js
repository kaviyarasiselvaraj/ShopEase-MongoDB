const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      unique: true,
      required: true
    },

    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    customer_name: {
      type: String,
      required: true
    },

    email: {
      type: String,
      required: true
    },

    phone: {
      type: String,
      required: true
    },

    address: {
      type: String,
      required: true
    },

    city: {
      type: String,
      required: true
    },

    state: {
      type: String,
      required: true
    },

    pincode: {
      type: String,
      required: true
    },

    payment_method: {
      type: String,
      required: true
    },

    subtotal: {
      type: Number,
      required: true
    },

    discount: {
      type: Number,
      default: 0
    },

    delivery: {
      type: Number,
      default: 0
    },

    total: {
      type: Number,
      required: true
    },

    status: {
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending"
    },

    items: [
      {
        product_id: Number,
        product_name: String,
        price: Number,
        quantity: Number,
        selected_size: String,
        selected_color: String,
        image: String
      }
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Order", orderSchema);