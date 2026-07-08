const express = require("express");
const { getCart, addItem, updateItemQuantity, removeItem, clearCart } = require("../controllers/cartController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/", getCart);
router.post("/items", addItem);
router.put("/items/:productId", updateItemQuantity);
router.delete("/items/:productId", removeItem);
router.delete("/", clearCart);

module.exports = router;
