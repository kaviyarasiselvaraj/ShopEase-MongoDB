
const express = require("express");
const mongoose = require("mongoose");

const Order = require("../models/Order");
const Product = require("../models/Product");
const Counter = require("../models/Counter");

const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

// PLACE ORDER
router.post("/", verifyToken, async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      customer,
      items,
      payment,
      discount
    } = req.body;

    if (
      !customer ||
      !customer.fullName ||
      !customer.email ||
      !customer.phone ||
      !customer.address ||
      !customer.city ||
      !customer.state ||
      !customer.pincode ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required customer and order details"
      });
    }

    const paymentMethod = payment || "Cash on Delivery";

    const allowedPayments = [
      "Cash on Delivery",
      "UPI",
      "Credit/Debit Card"
    ];

    if (!allowedPayments.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method"
      });
    }

    for (const item of items) {
      if (
        !Number.isInteger(Number(item.id)) ||
        Number(item.id) <= 0 ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity"
        });
      }
    }

    const orderItems = [];
    let subtotal = 0;

    await session.withTransaction(async () => {
      const counter = await Counter.findOneAndUpdate(
        { name: "orderId" },
        { $inc: { seq: 1 } },
        {
          new: true,
          upsert: true,
          session
        }
      );

      for (const item of items) {
        const product = await Product.findOne({
          id: Number(item.id)
        }).session(session);

        if (!product) {
          throw new Error(`Product ${item.id} is unavailable`);
        }

        if (product.stock < Number(item.quantity)) {
          throw new Error(`${product.name} does not have enough stock`);
        }

        const updatedProduct = await Product.findOneAndUpdate(
          {
            id: product.id,
            stock: { $gte: Number(item.quantity) }
          },
          {
            $inc: { stock: -Number(item.quantity) }
          },
          {
            new: true,
            session
          }
        );

        if (!updatedProduct) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }

        const quantity = Number(item.quantity);
        const price = Number(product.price);

        subtotal += price * quantity;

        orderItems.push({
          product_id: product.id,
          product_name: product.name,
          price,
          quantity,
          selected_size: item.size || "",
          selected_color: item.color || "",
          image: product.image || ""
        });
      }

      const discountAmount =
        Number(discount) > 0
          ? Math.min(subtotal * 0.1, subtotal)
          : 0;

      const delivery = subtotal >= 999 ? 0 : 49;
      const total = subtotal - discountAmount + delivery;

      await Order.create(
        [
          {
            id: counter.seq,
            user_id: req.user.id,
            customer_name: customer.fullName,
            email: customer.email,
            phone: customer.phone,
            address: customer.address,
            city: customer.city,
            state: customer.state,
            pincode: customer.pincode,
            payment_method: paymentMethod,
            subtotal,
            discount: discountAmount,
            delivery,
            total,
            status: "Pending",
            items: orderItems
          }
        ],
        { session }
      );

      req.placedOrderId = counter.seq;
      req.placedOrderTotal = total;
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      orderId: req.placedOrderId,
      total: req.placedOrderTotal
    });

  } catch (error) {
    console.error("Place Order Error:", error);

    res.status(400).json({
      success: false,
      message: error.message || "Failed to place order"
    });

  } finally {
    await session.endSession();
  }
});

// GET LOGGED-IN USER'S ORDERS (MY ORDERS)
router.get("/my-orders", verifyToken, async (req, res) => {
  try {
    const orders = await Order.find({
      user_id: req.user.id
    })
      .sort({ createdAt: -1 })
      .lean();

    const formattedOrders = orders.map((order) => ({
      id: order.id,
      customer_name: order.customer_name,
      email: order.email,
      phone: order.phone,
      address: order.address,
      city: order.city,
      state: order.state,
      pincode: order.pincode,
      payment_method: order.payment_method,
      subtotal: order.subtotal,
      discount: order.discount,
      delivery: order.delivery,
      total: order.total,
      status: order.status,
      created_at: order.createdAt,
      items: order.items.map((item) => ({
        id: item._id,
        product_id: item.product_id,
        name: item.product_name,
        price: item.price,
        quantity: item.quantity,
        size: item.selected_size,
        color: item.selected_color,
        image: item.image
      }))
    }));

    res.json({
      success: true,
      count: formattedOrders.length,
      orders: formattedOrders
    });

  } catch (error) {
    console.error("Fetch My Orders Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch your orders"
    });
  }
});

// GET ALL ORDERS (ADMIN ONLY)
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .lean();

    const formattedOrders = orders.map((order) => ({
      id: order.id,
      user_id: order.user_id,
      customer_name: order.customer_name,
      email: order.email,
      phone: order.phone,
      address: order.address,
      city: order.city,
      state: order.state,
      pincode: order.pincode,
      payment_method: order.payment_method,
      subtotal: order.subtotal,
      discount: order.discount,
      delivery: order.delivery,
      total: order.total,
      status: order.status,
      created_at: order.createdAt,
      items: order.items.map((item) => ({
        id: item._id,
        product_id: item.product_id,
        name: item.product_name,
        price: item.price,
        quantity: item.quantity,
        size: item.selected_size,
        color: item.selected_color,
        image: item.image
      }))
    }));

    res.json({
      success: true,
      orders: formattedOrders
    });

  } catch (error) {
    console.error("Fetch Orders Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch orders"
    });
  }
});

// UPDATE ORDER STATUS (ADMIN ONLY)
router.patch("/:id/status", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const allowedStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled"
    ];

    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }

    const order = await Order.findOneAndUpdate(
      { id: Number(req.params.id) },
      { $set: { status } },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.json({
      success: true,
      message: "Order status updated successfully"
    });

  } catch (error) {
    console.error("Update Order Status Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update order status"
    });
  }
});

module.exports = router;
