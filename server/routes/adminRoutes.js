const express = require("express");
const { getDashboardStats, getCustomers, toggleCustomerActive } = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/dashboard", getDashboardStats);
router.get("/customers", getCustomers);
router.put("/customers/:id/toggle-active", toggleCustomerActive);

module.exports = router;
