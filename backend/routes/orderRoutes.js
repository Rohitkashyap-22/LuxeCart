const express = require("express");
const router = express.Router();

const {
   getOrders,
   getOrderById,
   createOrder,
   updateOrderStatus,
   getMyOrders,
} = require("../controllers/orderController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Admin-only routes

router.get("/", authMiddleware, adminMiddleware, getOrders);
router.patch("/:id/status", authMiddleware, adminMiddleware, updateOrderStatus);

// Logged-in user routes

router.get("/my-orders", authMiddleware, getMyOrders);
router.get("/:id", authMiddleware, getOrderById);
router.post("/", authMiddleware, createOrder);

module.exports = router;
