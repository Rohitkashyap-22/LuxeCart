const express = require("express");
const router = express.Router();

const {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  getMyOrders,
} = require("../controllers/orderController");

router.get("/", getOrders);
router.get("/my-orders", getMyOrders);
router.get("/:id", getOrderById);
router.post("/", createOrder);
router.patch("/:id/status", updateOrderStatus);

module.exports = router;