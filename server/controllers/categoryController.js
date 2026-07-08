const Category = require("../models/Category");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

// @route GET /api/categories
const getCategories = catchAsync(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  res.json({ success: true, categories });
});

// @route POST /api/categories (admin)
const createCategory = catchAsync(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, category });
});

// @route PUT /api/categories/:id (admin)
const updateCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new ApiError(404, "Category not found.");
  res.json({ success: true, category });
});

// @route DELETE /api/categories/:id (admin)
const deleteCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, "Category not found.");
  res.json({ success: true, message: "Category deleted." });
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
