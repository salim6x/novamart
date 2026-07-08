const crypto = require("crypto");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");
const razorpay = require("../config/razorpay");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const sendEmail = require("../utils/sendEmail");

const SHIPPING_FLAT_RATE = 49;
const FREE_SHIPPING_THRESHOLD = 999;

const generateOrderNumber = () => `NM${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 900 + 100)}`;

const calculateTotals = (items) => {
  const itemsPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingPrice = itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_RATE;
  return { itemsPrice, shippingPrice, totalPrice: itemsPrice + shippingPrice };
};

// Decrements stock for each ordered item (variant-aware)
const decrementStock = async (items) => {
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) continue;
    if (item.variantId) {
      const variant = product.variants.id(item.variantId);
      if (variant) variant.stock = Math.max(0, variant.stock - item.quantity);
    } else {
      product.stock = Math.max(0, product.stock - item.quantity);
    }
    product.numSold += item.quantity;
    await product.save();
  }
};

// @desc  Create a Razorpay order for the current cart (call before showing checkout widget)
// @route POST /api/orders/razorpay/create
const createRazorpayOrder = catchAsync(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) throw new ApiError(400, "Your cart is empty.");

  const { totalPrice } = calculateTotals(cart.items);

  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(totalPrice * 100), // paise
    currency: "INR",
    receipt: `cart_${req.user._id}_${Date.now()}`,
  });

  res.json({
    success: true,
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
});

// @desc  Verify Razorpay signature and place the order
// @route POST /api/orders/razorpay/verify
const verifyRazorpayAndPlaceOrder = catchAsync(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, shippingAddress } = req.body;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  if (expectedSignature !== razorpaySignature) {
    throw new ApiError(400, "Payment verification failed.");
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) throw new ApiError(400, "Your cart is empty.");

  const { itemsPrice, shippingPrice, totalPrice } = calculateTotals(cart.items);

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: cart.items,
    shippingAddress,
    paymentMethod: "razorpay",
    paymentResult: { razorpayOrderId, razorpayPaymentId, razorpaySignature },
    isPaid: true,
    paidAt: new Date(),
    itemsPrice,
    shippingPrice,
    totalPrice,
    status: "processing",
    trackingHistory: [{ status: "processing", note: "Payment confirmed, order is being prepared." }],
  });

  await decrementStock(cart.items);
  cart.items = [];
  await cart.save();

  await sendEmail({
    to: req.user.email,
    subject: `NovaMart order ${order.orderNumber} confirmed`,
    html: `<p>Thanks for your order! Total paid: ₹${totalPrice}. We'll notify you as it ships.</p>`,
  });

  res.status(201).json({ success: true, order });
});

// @desc  Place an order paying Cash on Delivery
// @route POST /api/orders/cod
const placeCodOrder = catchAsync(async (req, res) => {
  const { shippingAddress } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) throw new ApiError(400, "Your cart is empty.");

  const { itemsPrice, shippingPrice, totalPrice } = calculateTotals(cart.items);

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: cart.items,
    shippingAddress,
    paymentMethod: "cod",
    isPaid: false,
    itemsPrice,
    shippingPrice,
    totalPrice,
    status: "processing",
    trackingHistory: [{ status: "processing", note: "Order placed. Pay on delivery." }],
  });

  await decrementStock(cart.items);
  cart.items = [];
  await cart.save();

  await sendEmail({
    to: req.user.email,
    subject: `NovaMart order ${order.orderNumber} confirmed`,
    html: `<p>Your Cash on Delivery order is confirmed. Total due: ₹${totalPrice}.</p>`,
  });

  res.status(201).json({ success: true, order });
});

// @route GET /api/orders/my
const getMyOrders = catchAsync(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

// @route GET /api/orders/:id
const getOrderById = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email");
  if (!order) throw new ApiError(404, "Order not found.");

  const isOwner = order.user._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    throw new ApiError(403, "You do not have access to this order.");
  }
  res.json({ success: true, order });
});

// @route POST /api/orders/:id/cancel
const cancelOrder = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.user.toString() !== req.user._id.toString()) throw new ApiError(403, "Not your order.");
  if (["shipped", "out_for_delivery", "delivered"].includes(order.status)) {
    throw new ApiError(400, "This order can no longer be cancelled.");
  }

  order.status = "cancelled";
  order.cancelledAt = new Date();
  order.trackingHistory.push({ status: "cancelled", note: "Cancelled by customer." });
  await order.save();

  res.json({ success: true, order });
});

// @route POST /api/orders/:id/return
const requestReturn = catchAsync(async (req, res) => {
  const { reason, comment } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.user.toString() !== req.user._id.toString()) throw new ApiError(403, "Not your order.");
  if (order.status !== "delivered") throw new ApiError(400, "Only delivered orders can be returned.");

  order.returnRequest = { reason, comment, status: "requested", requestedAt: new Date() };
  await order.save();

  res.json({ success: true, order });
});

// ---------- Admin ----------

// @route GET /api/orders (admin)
const getAllOrders = catchAsync(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const pageNum = Math.max(Number(page), 1);
  const pageSize = Math.min(Number(limit), 100);

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * pageSize)
      .limit(pageSize),
    Order.countDocuments(filter),
  ]);

  res.json({ success: true, orders, page: pageNum, totalPages: Math.ceil(total / pageSize), totalResults: total });
});

// @route PUT /api/orders/:id/status (admin)
const updateOrderStatus = catchAsync(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found.");

  order.status = status;
  order.trackingHistory.push({ status, note });
  if (status === "delivered") order.deliveredAt = new Date();
  await order.save();

  res.json({ success: true, order });
});

// @route PUT /api/orders/:id/return (admin) — approve/reject/refund a return
const updateReturnStatus = catchAsync(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order || !order.returnRequest) throw new ApiError(404, "Return request not found.");

  order.returnRequest.status = status;
  await order.save();
  res.json({ success: true, order });
});

module.exports = {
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
};
