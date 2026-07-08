const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const catchAsync = require("../utils/catchAsync");

// @route GET /api/admin/dashboard
const getDashboardStats = catchAsync(async (req, res) => {
  const [totalOrders, totalCustomers, totalProducts, revenueAgg, statusBreakdown, lowStockCount] =
    await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: "customer" }),
      Product.countDocuments({ isActive: true }),
      Order.aggregate([
        { $match: { isPaid: true } },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } },
      ]),
      Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Product.countDocuments({ $expr: { $lte: ["$stock", "$lowStockThreshold"] } }),
    ]);

  // Last 7 days of sales for the chart
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const salesTrend = await Order.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo }, isPaid: true } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        revenue: { $sum: "$totalPrice" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const topProducts = await Product.find({ isActive: true }).sort({ numSold: -1 }).limit(5).select("name numSold price");

  res.json({
    success: true,
    stats: {
      totalOrders,
      totalCustomers,
      totalProducts,
      totalRevenue: revenueAgg[0]?.total || 0,
      lowStockCount,
      statusBreakdown,
      salesTrend,
      topProducts,
    },
  });
});

// @route GET /api/admin/customers
const getCustomers = catchAsync(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const pageNum = Math.max(Number(page), 1);
  const pageSize = Math.min(Number(limit), 100);

  const [customers, total] = await Promise.all([
    User.find({ role: "customer" })
      .select("name email phone isActive isEmailVerified createdAt")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * pageSize)
      .limit(pageSize),
    User.countDocuments({ role: "customer" }),
  ]);

  res.json({ success: true, customers, page: pageNum, totalPages: Math.ceil(total / pageSize), totalResults: total });
});

// @route PUT /api/admin/customers/:id/toggle-active
const toggleCustomerActive = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, user: { id: user._id, isActive: user.isActive } });
});

module.exports = { getDashboardStats, getCustomers, toggleCustomerActive };
