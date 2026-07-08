const express = require("express");
const {
  getProducts,
  autocomplete,
  getProductBySlug,
  getRelatedProducts,
  addReview,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
} = require("../controllers/productController");
const { protect, authorize } = require("../middleware/auth");
const { upload } = require("../middleware/upload");

const router = express.Router();

// Public
router.get("/", getProducts);
router.get("/autocomplete", autocomplete);
router.get("/admin/low-stock", protect, authorize("admin"), getLowStockProducts);
router.get("/:slug", getProductBySlug);
router.get("/:id/related", getRelatedProducts);

// Customer
router.post("/:id/reviews", protect, addReview);

// Admin
router.post("/", protect, authorize("admin"), upload.array("images", 6), createProduct);
router.put("/:id", protect, authorize("admin"), upload.array("images", 6), updateProduct);
router.delete("/:id", protect, authorize("admin"), deleteProduct);

module.exports = router;
