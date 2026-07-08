const Cart = require("../models/Cart");
const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

// @route GET /api/cart
const getCart = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.json({ success: true, cart });
});

// @route POST /api/cart/items
const addItem = catchAsync(async (req, res) => {
  const { productId, variantId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(404, "Product not found.");

  let price = product.price;
  let stockAvailable = product.stock;
  if (variantId) {
    const variant = product.variants.id(variantId);
    if (!variant) throw new ApiError(404, "Product variant not found.");
    price = variant.priceOverride || product.price;
    stockAvailable = variant.stock;
  }
  if (stockAvailable < quantity) throw new ApiError(400, "Not enough stock available.");

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find(
    (i) => i.product.toString() === productId && String(i.variantId) === String(variantId || null)
  );

  if (existing) {
    existing.quantity += Number(quantity);
  } else {
    cart.items.push({
      product: product._id,
      variantId: variantId || null,
      name: product.name,
      image: product.images[0]?.url,
      price,
      quantity,
    });
  }

  await cart.save();
  res.status(201).json({ success: true, cart });
});

// @route PUT /api/cart/items/:productId
const updateItemQuantity = catchAsync(async (req, res) => {
  const { quantity } = req.body;
  const { productId } = req.params;
  const { variantId } = req.query;

  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find(
    (i) => i.product.toString() === productId && String(i.variantId) === String(variantId || null)
  );
  if (!item) throw new ApiError(404, "Item not found in cart.");

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i !== item);
  } else {
    item.quantity = quantity;
  }
  await cart.save();
  res.json({ success: true, cart });
});

// @route DELETE /api/cart/items/:productId
const removeItem = catchAsync(async (req, res) => {
  const { productId } = req.params;
  const { variantId } = req.query;

  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter(
    (i) => !(i.product.toString() === productId && String(i.variantId) === String(variantId || null))
  );
  await cart.save();
  res.json({ success: true, cart });
});

// @route DELETE /api/cart
const clearCart = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  cart.couponCode = null;
  await cart.save();
  res.json({ success: true, cart });
});

module.exports = { getCart, addItem, updateItemQuantity, removeItem, clearCart };
