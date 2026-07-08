const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const { uploadToCloudinary, deleteFromCloudinary } = require("../middleware/upload");

// @desc  List products with search, filters, sort, and pagination
// @route GET /api/products
const getProducts = catchAsync(async (req, res) => {
  const {
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    rating,
    sort,
    page = 1,
    limit = 12,
    featured,
    bestSeller,
    newArrival,
    flashSale,
  } = req.query;

  const filter = { isActive: true };

  if (search) filter.$text = { $search: search };
  if (category) filter.category = category;
  if (brand) filter.brand = { $in: brand.split(",") };
  if (rating) filter.rating = { $gte: Number(rating) };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (featured === "true") filter.isFeatured = true;
  if (bestSeller === "true") filter.isBestSeller = true;
  if (newArrival === "true") filter.isNewArrival = true;
  if (flashSale === "true") filter["flashSale.isActive"] = true;

  const sortMap = {
    priceAsc: { price: 1 },
    priceDesc: { price: -1 },
    newest: { createdAt: -1 },
    rating: { rating: -1 },
    popularity: { numSold: -1 },
  };
  const sortBy = sortMap[sort] || { createdAt: -1 };

  const pageNum = Math.max(Number(page), 1);
  const pageSize = Math.min(Number(limit), 50);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sortBy)
      .skip((pageNum - 1) * pageSize)
      .limit(pageSize),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    page: pageNum,
    totalPages: Math.ceil(total / pageSize),
    totalResults: total,
  });
});

// @desc  Autocomplete suggestions (name + brand only, fast + light payload)
// @route GET /api/products/autocomplete?q=
const autocomplete = catchAsync(async (req, res) => {
  const q = req.query.q || "";
  if (!q.trim()) return res.json({ success: true, results: [] });

  const results = await Product.find(
    { $text: { $search: q }, isActive: true },
    { name: 1, slug: 1, images: { $slice: 1 }, price: 1 }
  ).limit(8);

  res.json({ success: true, results });
});

// @route GET /api/products/:slug
const getProductBySlug = catchAsync(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate("category", "name slug");
  if (!product) throw new ApiError(404, "Product not found.");
  res.json({ success: true, product });
});

// @route GET /api/products/:id/related
const getRelatedProducts = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found.");

  const related = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isActive: true,
  }).limit(8);

  res.json({ success: true, products: related });
});

// @route POST /api/products/:id/reviews
const addReview = catchAsync(async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found.");

  const alreadyReviewed = product.reviews.find((r) => r.user.toString() === req.user._id.toString());
  if (alreadyReviewed) throw new ApiError(400, "You have already reviewed this product.");

  product.reviews.push({ user: req.user._id, name: req.user.name, rating, comment });
  product.recalculateRating();
  await product.save();

  res.status(201).json({ success: true, message: "Review added." });
});

// ---------- Admin ----------

// @route POST /api/products (admin)
const createProduct = catchAsync(async (req, res) => {
  const images = [];
  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const uploaded = await uploadToCloudinary(file.buffer);
      images.push(uploaded);
    }
  }

  const product = await Product.create({ ...req.body, images });
  res.status(201).json({ success: true, product });
});

// @route PUT /api/products/:id (admin)
const updateProduct = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found.");

  if (req.files && req.files.length > 0) {
    const newImages = [];
    for (const file of req.files) {
      const uploaded = await uploadToCloudinary(file.buffer);
      newImages.push(uploaded);
    }
    product.images.push(...newImages);
  }

  Object.assign(product, req.body);
  await product.save();
  res.json({ success: true, product });
});

// @route DELETE /api/products/:id (admin)
const deleteProduct = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found.");

  for (const img of product.images) {
    if (img.publicId) await deleteFromCloudinary(img.publicId).catch(() => {});
  }
  await product.deleteOne();
  res.json({ success: true, message: "Product deleted." });
});

// @route GET /api/products/admin/low-stock (admin)
const getLowStockProducts = catchAsync(async (req, res) => {
  const products = await Product.find({
    $expr: { $lte: ["$stock", "$lowStockThreshold"] },
    isActive: true,
  });
  res.json({ success: true, products });
});

module.exports = {
  getProducts,
  autocomplete,
  getProductBySlug,
  getRelatedProducts,
  addReview,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
};
