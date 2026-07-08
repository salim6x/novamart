require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const Category = require("../models/Category");
const Product = require("../models/Product");

const categories = [
  { name: "Electronics", description: "Phones, laptops, gadgets and accessories." },
  { name: "Fashion", description: "Apparel, footwear, and accessories." },
  { name: "Home & Living", description: "Furniture, decor, and kitchenware." },
  { name: "Beauty & Personal Care", description: "Skincare, haircare, and grooming." },
];

const buildProducts = (categoryMap) => [
  {
    name: "Aurora Wireless Headphones",
    description: "Over-ear wireless headphones with active noise cancellation and 30-hour battery life.",
    brand: "SonicWave",
    category: categoryMap["Electronics"],
    price: 4999,
    compareAtPrice: 6999,
    sku: "SKU-ELEC-0001",
    stock: 40,
    isFeatured: true,
    isBestSeller: true,
    images: [{ url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800", publicId: "" }],
  },
  {
    name: "Pulse Smartwatch Pro",
    description: "Fitness smartwatch with heart-rate tracking, GPS, and a 7-day battery.",
    brand: "SonicWave",
    category: categoryMap["Electronics"],
    price: 7999,
    sku: "SKU-ELEC-0002",
    stock: 25,
    isNewArrival: true,
    images: [{ url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800", publicId: "" }],
  },
  {
    name: "Classic Denim Jacket",
    description: "Unisex washed-denim jacket with a relaxed fit, built for every season.",
    brand: "Urban Thread",
    category: categoryMap["Fashion"],
    price: 2499,
    sku: "SKU-FASH-0001",
    stock: 60,
    variants: [
      { size: "S", sku: "SKU-FASH-0001-S", stock: 15 },
      { size: "M", sku: "SKU-FASH-0001-M", stock: 20 },
      { size: "L", sku: "SKU-FASH-0001-L", stock: 15 },
      { size: "XL", sku: "SKU-FASH-0001-XL", stock: 10 },
    ],
    isBestSeller: true,
    images: [{ url: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800", publicId: "" }],
  },
  {
    name: "Runner Knit Sneakers",
    description: "Breathable knit sneakers with a cushioned sole for all-day comfort.",
    brand: "Urban Thread",
    category: categoryMap["Fashion"],
    price: 3299,
    compareAtPrice: 3999,
    sku: "SKU-FASH-0002",
    stock: 50,
    flashSale: { isActive: true, discountPercent: 20, endsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
    images: [{ url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800", publicId: "" }],
  },
  {
    name: "Nimbus Ceramic Dinner Set",
    description: "16-piece ceramic dinnerware set, dishwasher and microwave safe.",
    brand: "HearthCraft",
    category: categoryMap["Home & Living"],
    price: 3499,
    sku: "SKU-HOME-0001",
    stock: 30,
    isNewArrival: true,
    images: [{ url: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800", publicId: "" }],
  },
  {
    name: "Lumen Table Lamp",
    description: "Warm-glow ceramic table lamp with a linen shade.",
    brand: "HearthCraft",
    category: categoryMap["Home & Living"],
    price: 1899,
    sku: "SKU-HOME-0002",
    stock: 4,
    lowStockThreshold: 5,
    images: [{ url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800", publicId: "" }],
  },
  {
    name: "Velora Vitamin C Serum",
    description: "Brightening serum with 10% vitamin C and hyaluronic acid.",
    brand: "Velora",
    category: categoryMap["Beauty & Personal Care"],
    price: 899,
    sku: "SKU-BEAU-0001",
    stock: 100,
    isBestSeller: true,
    images: [{ url: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800", publicId: "" }],
  },
  {
    name: "Velora Matte Lipstick Trio",
    description: "Set of three long-wear matte lipsticks in everyday shades.",
    brand: "Velora",
    category: categoryMap["Beauty & Personal Care"],
    price: 1299,
    sku: "SKU-BEAU-0002",
    stock: 45,
    isNewArrival: true,
    images: [{ url: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=800", publicId: "" }],
  },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB for seeding...");

  const destroy = process.argv.includes("--destroy");

  if (destroy) {
    await Promise.all([User.deleteMany({ role: "customer" }), Category.deleteMany({}), Product.deleteMany({})]);
    console.log("Sample data cleared.");
    process.exit(0);
  }

  // Admin user
  const adminEmail = process.env.ADMIN_EMAIL || "admin@novamart.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "NovaMart Admin",
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || "Admin@12345",
      role: "admin",
      isEmailVerified: true,
    });
    console.log(`Admin created: ${adminEmail}`);
  } else {
    console.log("Admin already exists, skipping.");
  }

  // Categories
  const categoryMap = {};
  for (const cat of categories) {
    let doc = await Category.findOne({ name: cat.name });
    if (!doc) doc = await Category.create(cat);
    categoryMap[cat.name] = doc._id;
  }
  console.log(`Categories ready: ${Object.keys(categoryMap).join(", ")}`);

  // Products
  const products = buildProducts(categoryMap);
  let created = 0;
  for (const p of products) {
    const exists = await Product.findOne({ sku: p.sku });
    if (!exists) {
      await Product.create(p);
      created++;
    }
  }
  console.log(`${created} sample products created (existing ones skipped).`);

  console.log("Seeding complete.");
  process.exit(0);
};

run().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
