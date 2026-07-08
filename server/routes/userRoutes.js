const express = require("express");
const {
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  toggleWishlist,
  getWishlist,
} = require("../controllers/userController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.put("/me", updateProfile);
router.post("/me/addresses", addAddress);
router.put("/me/addresses/:addressId", updateAddress);
router.delete("/me/addresses/:addressId", deleteAddress);
router.get("/me/wishlist", getWishlist);
router.post("/me/wishlist/:productId", toggleWishlist);

module.exports = router;
