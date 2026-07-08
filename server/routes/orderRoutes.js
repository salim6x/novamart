const express = require("express");
const {
  createRazorpayOrder,
  verifyRazorpayAndPlaceOrder,
  placeCodOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  requestReturn,
  getAllOrders,
  updateOrderStatus,
  updateReturnStatus,
} = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

// Customer checkout
router.post("/razorpay/create", createRazorpayOrder);
router.post("/razorpay/verify", verifyRazorpayAndPlaceOrder);
router.post("/cod", placeCodOrder);

// Customer order management
router.get("/my", getMyOrders);
router.post("/:id/cancel", cancelOrder);
router.post("/:id/return", requestReturn);

// Admin
router.get("/", authorize("admin"), getAllOrders);
router.put("/:id/status", authorize("admin"), updateOrderStatus);
router.put("/:id/return", authorize("admin"), updateReturnStatus);

// Shared (owner or admin) — placed after the more specific routes above
router.get("/:id", getOrderById);

module.exports = router;
