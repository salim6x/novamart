const mongoose = require("mongoose");
const slugify = require("slugify");

const variantSchema = new mongoose.Schema(
  {
    size: { type: String },
    color: { type: String },
    sku: { type: String, required: true },
    stock: { type: Number, required: true, default: 0 },
    priceOverride: { type: Number }, // if variant costs differently than base price
  },
  { _id: true }
);

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true },
    description: { type: String, required: true },
    brand: { type: String, default: "Generic" },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    images: [{ url: String, publicId: String }],

    price: { type: Number, required: true },
    compareAtPrice: { type: Number }, // for showing strike-through discounts
    sku: { type: String, required: true, unique: true },
    barcode: { type: String },

    variants: [variantSchema],
    stock: { type: Number, required: true, default: 0 }, // used when no variants
    lowStockThreshold: { type: Number, default: 5 },

    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: true },
    flashSale: {
      isActive: { type: Boolean, default: false },
      discountPercent: { type: Number, default: 0 },
      endsAt: { type: Date },
    },

    reviews: [reviewSchema],
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },

    numSold: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", brand: "text" });

productSchema.pre("save", function (next) {
  if (this.isModified("name")) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + "-" + Date.now().toString().slice(-5);
  }
  next();
});

// Recalculate aggregate rating whenever reviews change
productSchema.methods.recalculateRating = function () {
  if (this.reviews.length === 0) {
    this.rating = 0;
    this.numReviews = 0;
    return;
  }
  const total = this.reviews.reduce((sum, r) => sum + r.rating, 0);
  this.rating = total / this.reviews.length;
  this.numReviews = this.reviews.length;
};

// True stock level: sum of variant stock if variants exist, else base stock
productSchema.virtual("totalStock").get(function () {
  if (this.variants && this.variants.length > 0) {
    return this.variants.reduce((sum, v) => sum + v.stock, 0);
  }
  return this.stock;
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Product", productSchema);
